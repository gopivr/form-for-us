package com.fresveg.marketplace.account;

import com.fresveg.marketplace.MarketplaceProperties;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.HttpClients;
import com.fresveg.marketplace.support.Ids;
import com.fresveg.marketplace.support.Json;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.HexFormat;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import tools.jackson.databind.node.ObjectNode;

/** Six-digit codes that prove someone can read an email address or phone. Only a hash is stored. */
@Component
public class VerificationCodes {
    public static final Duration VALIDITY = Duration.ofMinutes(15);
    static final int MAX_ATTEMPTS = 5;
    private static final Duration RESEND_DELAY = Duration.ofSeconds(60);
    private static final Logger LOG = LoggerFactory.getLogger(VerificationCodes.class);

    public enum Purpose {
        EMAIL("emailVerification", "email", "email_verification"),
        PHONE("phoneVerification", "phone", "phone_verification"),
        PASSWORD("passwordReset", "email", "password_reset");

        private final String stateKey;
        private final String channel;
        private final String webhookPurpose;

        Purpose(String stateKey, String channel, String webhookPurpose) {
            this.stateKey = stateKey;
            this.channel = channel;
            this.webhookPurpose = webhookPurpose;
        }
    }

    /** The code is only set in local development, to show it on the page. */
    public record Sent(String deliveryMode, String visibleCode) {}

    private final Db db;
    private final MarketplaceProperties.Verification settings;
    private final RestClient http = HttpClients.create("");

    public VerificationCodes(Db db, MarketplaceProperties properties) {
        this.db = db;
        this.settings = properties.verification();
    }

    /** Creates a code, which replaces the previous one, and sends it. */
    @Transactional
    public Sent send(String userId, String name, Purpose purpose, String target) {
        ObjectNode state = lock(userId);
        long now = System.currentTimeMillis();
        long lastSent = longValue(state.path(purpose.stateKey).path("sentAt").asString("0"));
        if (now - lastSent < RESEND_DELAY.toMillis()) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Please wait a minute before requesting another code.");
        }
        String code = Ids.code();
        state.set(purpose.stateKey, state.objectNode().put("target", target).put("hash", hash(purpose, target, code))
                .put("expiresAt", now + VALIDITY.toMillis()).put("attempts", 0).put("sentAt", now));
        save(userId, state);
        return deliver(purpose, target, code, name);
    }

    /** Fails unless the code is the last one sent for this purpose. Each code works once. */
    // Failed attempts must be counted, so they are saved although an exception is thrown.
    @Transactional(noRollbackFor = ApiException.class)
    public void check(String userId, Purpose purpose, String target, String code) {
        ObjectNode state = lock(userId);
        if (!(state.get(purpose.stateKey) instanceof ObjectNode pending)
                || !target.equalsIgnoreCase(Json.text(pending, "target"))) {
            throw ApiException.badRequest("Please request a new code first.");
        }
        if (System.currentTimeMillis() > longValue(Json.textOr("0", pending, "expiresAt"))) {
            throw ApiException.badRequest("The code has expired. Please request a new one.");
        }
        int attempts = pending.path("attempts").asInt(0);
        if (attempts >= MAX_ATTEMPTS) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Too many wrong codes. Please request a new one.");
        }
        byte[] expected = Json.textOr("", pending, "hash").getBytes(StandardCharsets.UTF_8);
        if (!MessageDigest.isEqual(expected, hash(purpose, target, code).getBytes(StandardCharsets.UTF_8))) {
            pending.put("attempts", attempts + 1);
            save(userId, state);
            throw ApiException.badRequest("Invalid verification code. " + (MAX_ATTEMPTS - attempts - 1) + " attempt(s) remaining.");
        }
        state.remove(purpose.stateKey);
        save(userId, state);
    }

    private ObjectNode lock(String userId) {
        return db.first("SELECT verification_state FROM users WHERE id = ? FOR UPDATE", userId).object("verification_state");
    }

    private void save(String userId, ObjectNode state) {
        db.update("UPDATE users SET verification_state = ?::jsonb WHERE id = ?", state, userId);
    }

    private Sent deliver(Purpose purpose, String target, String code, String name) {
        String url = purpose == Purpose.PHONE ? settings.smsWebhookUrl() : settings.emailWebhookUrl();
        if (url != null && !url.isBlank()) {
            try {
                http.post().uri(url).contentType(MediaType.APPLICATION_JSON).body(Map.of("channel", purpose.channel,
                        "target", target, "otp", code, "purpose", purpose.webhookPurpose, "userName", name))
                        .retrieve().toBodilessEntity();
                return new Sent("webhook", null);
            } catch (RestClientException e) {
                LOG.error("The notification webhook failed", e);
                throw ApiException.unavailable("The code could not be sent. Please try again later.");
            }
        }
        if (settings.showCodes()) {
            return new Sent("dev_preview", code);
        }
        LOG.warn("No webhook is set up for sending codes by {}", purpose.channel);
        throw ApiException.unavailable("Sending codes by " + purpose.channel + " is not available yet.");
    }

    private String hash(Purpose purpose, String target, String code) {
        try {
            var mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(settings.secret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(
                    (purpose + ":" + target.toLowerCase() + ":" + code).getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private static long longValue(String text) {
        try {
            return Long.parseLong(text);
        } catch (NumberFormatException e) {
            return 0;
        }
    }
}
