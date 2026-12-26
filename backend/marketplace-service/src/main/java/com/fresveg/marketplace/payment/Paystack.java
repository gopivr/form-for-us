package com.fresveg.marketplace.payment;

import com.fresveg.marketplace.MarketplaceProperties;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.HttpClients;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import tools.jackson.databind.JsonNode;

/** Calls to the Paystack API. */
@Component
class Paystack {
    private static final Logger LOG = LoggerFactory.getLogger(Paystack.class);

    private final RestClient http;
    private final String secretKey;

    Paystack(MarketplaceProperties properties) {
        this.secretKey = properties.paystack().secretKey() == null ? "" : properties.paystack().secretKey().strip();
        this.http = HttpClients.create(properties.paystack().url());
    }

    void requireConfigured() {
        if (secretKey.isEmpty()) {
            throw ApiException.unavailable("Online payment is not available yet. Please choose another payment method.");
        }
    }

    JsonNode initialize(Map<String, Object> transaction) {
        return call(() -> http.post().uri("/transaction/initialize").headers(h -> h.setBearerAuth(secretKey))
                .contentType(MediaType.APPLICATION_JSON).body(transaction).retrieve().body(JsonNode.class));
    }

    JsonNode verify(String reference) {
        return call(() -> http.get().uri("/transaction/verify/{reference}", reference)
                .headers(h -> h.setBearerAuth(secretKey)).retrieve().body(JsonNode.class));
    }

    boolean isSignedByPaystack(byte[] body, String signature) {
        try {
            var mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            byte[] expected = HexFormat.of().formatHex(mac.doFinal(body)).getBytes(StandardCharsets.UTF_8);
            return signature != null && MessageDigest.isEqual(expected, signature.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private interface Call {
        JsonNode run();
    }

    private static JsonNode call(Call call) {
        try {
            JsonNode response = call.run();
            if (response != null && response.path("status").asBoolean(false) && response.path("data").isObject()) {
                return response.get("data");
            }
            LOG.error("Paystack refused the request: {}", response);
        } catch (HttpClientErrorException e) {
            LOG.error("Paystack refused the request: {}", e.getResponseBodyAsString());
        } catch (RestClientException e) {
            LOG.error("Paystack is not reachable", e);
        }
        throw new ApiException(HttpStatus.BAD_GATEWAY, "Paystack could not process this request. Please try again.");
    }
}
