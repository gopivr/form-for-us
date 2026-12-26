package com.fresveg.marketplace;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Consumer;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Stands in for Keycloak and Paystack. */
final class FakeServices {
    static final String ISSUER = "https://issuer.example.test";
    static final JsonMapper MAPPER = new JsonMapper();

    record Login(String id, String email, String password, boolean verified) {}

    /** By email address. */
    final Map<String, Login> logins = new ConcurrentHashMap<>();
    /** Payments that were started, by reference. */
    final Map<String, JsonNode> payments = new ConcurrentHashMap<>();
    volatile String paymentStatus = "success";
    volatile String currency = "NGN";
    private final RSAKey key;
    private final HttpServer server;

    FakeServices() {
        try {
            key = new RSAKeyGenerator(2048).keyID("test").generate();
            server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
        server.createContext("/jwks", exchange -> reply(exchange, 200, new JWKSet(key.toPublicJWK()).toString()));
        server.createContext("/realms/", this::token);
        server.createContext("/admin/realms/fresveg/users", this::users);
        server.createContext("/transaction/", this::paystack);
        server.start();
    }

    String url() {
        return "http://127.0.0.1:" + server.getAddress().getPort();
    }

    String token(String id, String email, boolean verified, Consumer<JWTClaimsSet.Builder> change) {
        try {
            var claims = new JWTClaimsSet.Builder().issuer(ISSUER).subject(id).audience(List.of("fresveg-gateway", "account"))
                    .claim("typ", "Bearer").claim("azp", "fresveg").claim("email", email).claim("email_verified", verified)
                    .issueTime(new Date()).expirationTime(Date.from(Instant.now().plusSeconds(600)));
            change.accept(claims);
            var jwt = new SignedJWT(new JWSHeader.Builder(JWSAlgorithm.RS256).keyID("test").build(), claims.build());
            jwt.sign(new RSASSASigner(key));
            return jwt.serialize();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private void token(HttpExchange exchange) throws IOException {
        Map<String, String> form = Stream.of(body(exchange).split("&")).map(pair -> pair.split("=", 2))
                .collect(Collectors.toMap(pair -> pair[0], pair -> URLDecoder.decode(pair[1], StandardCharsets.UTF_8)));
        if (exchange.getRequestURI().getPath().contains("/master/")) {
            reply(exchange, 200, "{\"access_token\":\"admin\",\"expires_in\":60}");
            return;
        }
        Login login = logins.values().stream().filter(l -> form.get("grant_type").equals("password")
                ? l.email().equals(form.get("username")) && l.password().equals(form.get("password"))
                : ("refresh-" + l.id()).equals(form.get("refresh_token"))).findFirst().orElse(null);
        if (login == null) {
            reply(exchange, 401, "{\"error\":\"invalid_grant\"}");
        } else {
            reply(exchange, 200, MAPPER.writeValueAsString(Map.of("refresh_token", "refresh-" + login.id(), "id_token", "id",
                    "access_token", token(login.id(), login.email(), login.verified(), c -> { }))));
        }
    }

    private void users(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath().substring("/admin/realms/fresveg/users".length());
        String method = exchange.getRequestMethod();
        JsonNode body = method.equals("GET") ? null : MAPPER.readTree(body(exchange));
        if (method.equals("POST")) {
            String email = body.get("email").asString();
            var login = new Login(UUID.randomUUID().toString(), email,
                    body.get("credentials").get(0).get("value").asString(), body.get("emailVerified").asBoolean());
            if (logins.putIfAbsent(email, login) != null) {
                reply(exchange, 409, "{}");
            } else {
                exchange.getResponseHeaders().set("Location", url() + "/admin/realms/fresveg/users/" + login.id());
                reply(exchange, 201, "");
            }
        } else if (path.isEmpty()) {
            String query = exchange.getRequestURI().getQuery();
            Login login = logins.get(query.substring("email=".length(), query.indexOf('&')));
            reply(exchange, 200, login == null ? "[]" : "[{\"id\":\"" + login.id() + "\"}]");
        } else {
            Login login = logins.values().stream().filter(l -> path.startsWith("/" + l.id())).findFirst().orElseThrow();
            if (path.endsWith("/reset-password")) {
                logins.put(login.email(), new Login(login.id(), login.email(), body.get("value").asString(), login.verified()));
            } else if (method.equals("PUT")) {
                logins.remove(login.email());
                String email = body.get("email").asString();
                logins.put(email, new Login(login.id(), email, login.password(), body.get("emailVerified").asBoolean()));
            }
            reply(exchange, 200, "{\"id\":\"" + login.id() + "\",\"email\":\"" + login.email() + "\"}");
        }
    }

    private void paystack(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        if (path.endsWith("/initialize")) {
            JsonNode request = MAPPER.readTree(body(exchange));
            payments.put(request.get("reference").asString(), request);
            reply(exchange, 200, "{\"status\":true,\"data\":{\"authorization_url\":\"https://pay.example/x\",\"access_code\":\"x\"}}");
        } else {
            reply(exchange, 200, MAPPER.writeValueAsString(Map.of("status", true, "data",
                    transaction(path.substring(path.lastIndexOf('/') + 1)))));
        }
    }

    Map<String, Object> transaction(String reference) {
        return Map.of("id", 42, "reference", reference, "status", paymentStatus, "currency", currency, "channel", "card",
                "amount", payments.get(reference).get("amount").asLong());
    }

    private static String body(HttpExchange exchange) throws IOException {
        return new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    }

    private static void reply(HttpExchange exchange, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.sendResponseHeaders(status, bytes.length == 0 ? -1 : bytes.length);
        exchange.getResponseBody().write(bytes);
        exchange.close();
    }
}
