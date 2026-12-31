package com.fresveg.marketplace.account;

import com.fresveg.marketplace.account.VerificationCodes.Purpose;
import com.fresveg.marketplace.security.CurrentUser;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.time.Instant;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

/** Registration, sign-in, password reset, and confirming an email address or phone number. */
@RestController
@RequestMapping("/api")
class AuthController {
    private static final int MIN_PASSWORD_LENGTH = 6;

    private final Keycloak keycloak;
    private final Accounts accounts;
    private final VerificationCodes codes;
    private final CurrentUser currentUser;
    private final Db db;

    AuthController(Keycloak keycloak, Accounts accounts, VerificationCodes codes, CurrentUser currentUser, Db db) {
        this.keycloak = keycloak;
        this.accounts = accounts;
        this.codes = codes;
        this.currentUser = currentUser;
        this.db = db;
    }

    @GetMapping("/health")
    Map<String, Object> health() {
        db.first("SELECT 1 AS ok");
        return Json.map("status", "ok", "database", "PostgreSQL", "timestamp", Instant.now());
    }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, Object> register(@RequestBody JsonNode body) {
        String email = email(body);
        String password = newPassword(body, "password");
        String name = Json.textOr("FresVeg User", body, "displayName");
        String phone = Accounts.phone(Json.text(body, "phone"));
        if (!phone.isEmpty() && phone.replace("+", "").length() >= 7 && accounts.byPhone(phone) != null) {
            throw ApiException.conflict("An account with this mobile number already exists. Sign in with your mobile number instead.");
        }
        boolean verifyPhone = "phone".equalsIgnoreCase(Json.textOr("email", body, "verificationChannel"));
        if (verifyPhone && phone.replace("+", "").length() < 7) {
            throw ApiException.badRequest("Please enter a valid mobile number with at least 7 digits for OTP verification.");
        }
        String id = accounts.byEmail(email) != null ? null : keycloak.createUser(email, password, name, false);
        if (id == null) {
            throw ApiException.conflict("An account with this email address already exists. Sign in or use \"Forgot password\".");
        }
        Row user = accounts.create(id, email, name, Json.text(body, "role"), phone);

        String channel = verifyPhone ? "phone" : "email";
        String target = verifyPhone ? phone : email;
        Map<String, Object> verification = Json.map("channel", channel, "target", target);
        try {
            put(verification, codes.send(id, name, verifyPhone ? Purpose.PHONE : Purpose.EMAIL, target));
        } catch (ApiException e) {
            verification.put("deliveryMode", "unavailable"); // can be done later in the profile
        }
        Map<String, Object> response = session(keycloak.login(email, password));
        response.put("user", Accounts.json(user));
        response.put("verification", verification);
        return response;
    }

    @PostMapping("/auth/login")
    Map<String, Object> login(@RequestBody JsonNode body) {
        String loginEmail = resolveLoginEmail(body);
        var session = keycloak.login(loginEmail, password(body, "password"));
        Row user = accounts.afterLogin(session.claims());
        Map<String, Object> response = session(session);
        response.put("user", Accounts.json(user));
        return response;
    }

    private String resolveLoginEmail(JsonNode body) {
        String rawPhone = Json.textOr("", body, "phone");
        String rawEmail = Json.textOr("", body, "email");
        if (!rawPhone.isEmpty() || (!rawEmail.isEmpty() && !rawEmail.contains("@"))) {
            String targetPhone = !rawPhone.isEmpty() ? rawPhone : rawEmail;
            if (Accounts.phone(targetPhone).replace("+", "").length() < 7) {
                throw ApiException.badRequest("Please enter a valid mobile number.");
            }
            Row byPhone = accounts.byPhone(targetPhone);
            if (byPhone == null || byPhone.text("email", "").isBlank()) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "No account found with this mobile number.");
            }
            return byPhone.text("email").toLowerCase();
        }
        return email(body);
    }

    @PostMapping("/auth/refresh")
    Map<String, Object> refresh(@RequestBody JsonNode body) {
        String token = Json.text(body, "refreshToken");
        if (token == null) {
            throw ApiException.badRequest("A refresh token is required.");
        }
        return session(keycloak.refresh(token));
    }

    @PostMapping("/auth/forgot-password")
    Map<String, Object> forgotPassword(@RequestBody JsonNode body) {
        String email = email(body);
        Row user = accounts.byEmail(email);
        if (user == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "No account found with that email address.");
        }
        var sent = codes.send(user.text("id"), user.text("display_name", "FresVeg User"), Purpose.PASSWORD, email);
        return put(Json.map("ok", true, "email", email, "expiresInSeconds", VerificationCodes.VALIDITY.toSeconds(),
                "message", "A 6-digit password reset code has been sent to " + email + "."), sent);
    }

    @PostMapping("/auth/reset-password")
    Map<String, Object> resetPassword(@RequestBody JsonNode body) {
        String email = email(body);
        String code = code(body);
        String password = newPassword(body, "newPassword");
        Row user = accounts.byEmail(email);
        if (user == null) {
            throw ApiException.badRequest("Please request a new code first.");
        }
        codes.check(user.text("id"), Purpose.PASSWORD, email, code);

        String keycloakId = keycloak.findIdByEmail(email);
        if (keycloakId == null) {
            keycloakId = keycloak.createUser(email, password, user.text("display_name", ""), true);
        } else {
            keycloak.setPassword(keycloakId, password);
            keycloak.setVerifiedEmail(keycloakId, email);
        }
        if (!user.text("id").equals(keycloakId)) {
            accounts.changeId(user.text("id"), keycloakId);
        }
        db.update("UPDATE users SET email_verified = true WHERE id = ?", keycloakId);
        return Json.map("reset", true, "email", email, "message", "Your password has been changed. You can now sign in.");
    }

    @PostMapping("/auth/send-verification")
    Map<String, Object> sendVerification(@RequestBody JsonNode body) {
        User user = currentUser.get();
        boolean phone = "phone".equals(Json.text(body, "channel"));
        String target = phone ? phone(user, body) : Json.has(body, "email") ? email(body) : user.email().toLowerCase();
        if (!phone && isUsedByOther(user, target)) {
            throw ApiException.conflict("Another account already uses this email address.");
        }
        String channel = phone ? "phone" : "email";
        var sent = codes.send(user.id(), user.name(), phone ? Purpose.PHONE : Purpose.EMAIL, target);
        return put(Json.map("sent", true, "channel", channel, "target", target,
                "expiresInSeconds", VerificationCodes.VALIDITY.toSeconds(),
                "message", "6-digit " + channel + " verification code sent to " + target + "."), sent);
    }

    @PostMapping("/auth/verify-contact")
    Map<String, Object> verifyContact(@RequestBody JsonNode body) {
        User user = currentUser.get();
        boolean phone = "phone".equals(Json.text(body, "channel"));
        String target = phone ? phone(user, body) : Json.has(body, "email") ? email(body) : user.email().toLowerCase();
        codes.check(user.id(), phone ? Purpose.PHONE : Purpose.EMAIL, target, code(body));
        if (phone) {
            db.update("UPDATE users SET phone = ?, phone_verified = true WHERE id = ?", target, user.id());
        } else {
            if (isUsedByOther(user, target)) {
                throw ApiException.conflict("Another account already uses this email address.");
            }
            keycloak.setVerifiedEmail(user.id(), target);
            db.update("UPDATE users SET email = ?, email_verified = true WHERE id = ?", target, user.id());
        }
        return Json.map("verified", true, "channel", phone ? "phone" : "email",
                "message", (phone ? "Phone number" : "Email address") + " verified successfully!",
                "user", Accounts.json(accounts.byId(user.id())));
    }

    private boolean isUsedByOther(User user, String email) {
        Row other = accounts.byEmail(email);
        return other != null && !other.text("id").equals(user.id());
    }

    private static Map<String, Object> session(Keycloak.Session session) {
        return Json.map("token", session.accessToken(), "refreshToken", session.refreshToken(), "idToken", session.idToken());
    }

    private static Map<String, Object> put(Map<String, Object> response, VerificationCodes.Sent sent) {
        response.put("deliveryMode", sent.deliveryMode());
        if (sent.visibleCode() != null) {
            response.put("devOtp", sent.visibleCode());
        }
        return response;
    }

    private static String email(JsonNode body) {
        String email = Json.textOr("", body, "email").toLowerCase();
        if (!email.matches("[^@\\s]+@[^@\\s]+") || email.length() > 255) {
            throw ApiException.badRequest("Please enter a valid email address.");
        }
        return email;
    }

    private static String phone(User user, JsonNode body) {
        String phone = Accounts.phone(Json.textOr(user.phone(), body, "phone", "target"));
        if (phone.replace("+", "").length() < 7) {
            throw ApiException.badRequest("Please enter a valid phone number with at least 7 digits.");
        }
        return phone;
    }

    private static String code(JsonNode body) {
        String code = Json.textOr("", body, "otp");
        if (!code.matches("\\d{6}")) {
            throw ApiException.badRequest("Please enter the 6-digit verification code.");
        }
        return code;
    }

    /** Not stripped: spaces can be part of a password. */
    private static String password(JsonNode body, String field) {
        String password = body.path(field).asString("");
        if (password.isEmpty()) {
            throw ApiException.badRequest("Email and password are required.");
        }
        return password;
    }

    private static String newPassword(JsonNode body, String field) {
        String password = password(body, field);
        if (password.length() < MIN_PASSWORD_LENGTH) {
            throw ApiException.badRequest("The password must be at least " + MIN_PASSWORD_LENGTH + " characters long.");
        }
        return password;
    }
}
