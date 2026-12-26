package com.fresveg.marketplace.account;

import com.fresveg.marketplace.MarketplaceProperties;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.HttpClients;
import com.fresveg.marketplace.support.Json;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

/** Keycloak holds the passwords and issues the tokens. */
@Component
public class Keycloak {
    private static final Logger LOG = LoggerFactory.getLogger(Keycloak.class);

    public record Session(String accessToken, String refreshToken, String idToken, Jwt claims) {}

    private final MarketplaceProperties.Keycloak settings;
    private final JwtDecoder decoder;
    private final RestClient http;
    private String adminToken;
    private Instant adminTokenExpiry = Instant.EPOCH;

    public Keycloak(MarketplaceProperties properties, JwtDecoder decoder) {
        this.settings = properties.keycloak();
        this.decoder = decoder;
        this.http = HttpClients.create(settings.url());
    }

    public Session login(String email, String password) {
        return session(form("grant_type", "password", "client_id", settings.clientId(), "username", email,
                "password", password, "scope", "openid profile email"), "Invalid email or password.");
    }

    public Session refresh(String refreshToken) {
        return session(form("grant_type", "refresh_token", "client_id", settings.clientId(),
                "refresh_token", refreshToken), "Your session has ended. Please sign in again.");
    }

    /** Returns the id of the new user, or null when the email address is taken. */
    public String createUser(String email, String password, String name, boolean emailVerified) {
        String[] names = name.strip().split("\\s+", 2);
        var user = Map.of(
                "username", email, "email", email,
                // Keycloak refuses to sign in users without both names.
                "firstName", names[0].isEmpty() ? "FresVeg" : names[0], "lastName", names.length > 1 ? names[1] : "User",
                "enabled", true, "emailVerified", emailVerified,
                "credentials", List.of(Map.of("type", "password", "value", password, "temporary", false)));
        try {
            var location = http.post().uri(users()).headers(h -> h.setBearerAuth(adminToken()))
                    .contentType(MediaType.APPLICATION_JSON).body(user).retrieve().toBodilessEntity()
                    .getHeaders().getLocation();
            String path = location.getPath();
            return path.substring(path.lastIndexOf('/') + 1);
        } catch (HttpClientErrorException.Conflict e) {
            return null;
        } catch (HttpClientErrorException.BadRequest e) {
            LOG.warn("Keycloak rejected a registration: {}", e.getResponseBodyAsString());
            throw ApiException.badRequest("Please check your name, email address and password.");
        } catch (RestClientException e) {
            throw unavailable(e);
        }
    }

    /** Null when there is no such user. */
    public String findIdByEmail(String email) {
        try {
            JsonNode found = http.get().uri(users() + "?email={email}&exact=true", email)
                    .headers(h -> h.setBearerAuth(adminToken())).retrieve().body(JsonNode.class);
            return Json.text(Json.array(found).get(0), "id");
        } catch (RestClientException e) {
            throw unavailable(e);
        }
    }

    public void setPassword(String userId, String password) {
        try {
            http.put().uri(users() + "/{id}/reset-password", userId).headers(h -> h.setBearerAuth(adminToken()))
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("type", "password", "value", password, "temporary", false))
                    .retrieve().toBodilessEntity();
        } catch (RestClientException e) {
            throw unavailable(e);
        }
    }

    /** Called after the person entered the code sent to this address. */
    public void setVerifiedEmail(String userId, String email) {
        try {
            var user = (ObjectNode) http.get().uri(users() + "/{id}", userId)
                    .headers(h -> h.setBearerAuth(adminToken())).retrieve().body(JsonNode.class);
            user.put("email", email).put("username", email).put("emailVerified", true);
            ArrayNode actions = user.arrayNode();
            Json.array(user.get("requiredActions")).forEach(action -> {
                if (!action.asString().equals("VERIFY_EMAIL") && !action.asString().equals("UPDATE_PASSWORD")) {
                    actions.add(action);
                }
            });
            user.set("requiredActions", actions);
            http.put().uri(users() + "/{id}", userId).headers(h -> h.setBearerAuth(adminToken()))
                    .contentType(MediaType.APPLICATION_JSON).body(user).retrieve().toBodilessEntity();
        } catch (HttpClientErrorException.Conflict e) {
            throw ApiException.conflict("Another account already uses this email address.");
        } catch (RestClientException e) {
            throw unavailable(e);
        }
    }

    private Session session(MultiValueMap<String, String> form, String rejected) {
        try {
            JsonNode tokens = token(settings.realm(), form);
            return new Session(tokens.get("access_token").asString(), Json.text(tokens, "refresh_token"),
                    Json.text(tokens, "id_token"), decoder.decode(tokens.get("access_token").asString()));
        } catch (HttpClientErrorException e) {
            if (e.getStatusCode().value() == 400 || e.getStatusCode().value() == 401) {
                LOG.info("Keycloak refused a sign-in: {}", e.getResponseBodyAsString());
                throw ApiException.unauthorized(rejected);
            }
            throw unavailable(e);
        } catch (RestClientException e) {
            throw unavailable(e);
        }
    }

    private synchronized String adminToken() {
        if (Instant.now().isAfter(adminTokenExpiry)) {
            JsonNode tokens = token("master", form("grant_type", "password", "client_id", "admin-cli",
                    "username", settings.adminUsername(), "password", settings.adminPassword()));
            adminToken = tokens.get("access_token").asString();
            adminTokenExpiry = Instant.now().plusSeconds(tokens.get("expires_in").asInt() / 2);
        }
        return adminToken;
    }

    private JsonNode token(String realm, MultiValueMap<String, String> form) {
        return http.post().uri("/realms/{realm}/protocol/openid-connect/token", realm)
                .contentType(MediaType.APPLICATION_FORM_URLENCODED).body(form).retrieve().body(JsonNode.class);
    }

    private String users() {
        return "/admin/realms/" + settings.realm() + "/users";
    }

    private static MultiValueMap<String, String> form(String... keysAndValues) {
        var form = new LinkedMultiValueMap<String, String>();
        for (int i = 0; i < keysAndValues.length; i += 2) {
            form.add(keysAndValues[i], keysAndValues[i + 1]);
        }
        return form;
    }

    private static ApiException unavailable(RestClientException e) {
        LOG.error("Keycloak request failed", e);
        return ApiException.unavailable("Sign-in is not available right now. Please try again in a few minutes.");
    }
}
