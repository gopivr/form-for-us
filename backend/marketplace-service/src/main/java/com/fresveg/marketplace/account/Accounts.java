package com.fresveg.marketplace.account;

import com.fresveg.marketplace.security.Permission;
import com.fresveg.marketplace.security.Roles;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;

/** User profiles, and the shops that are part of a vendor's profile. */
@Component
public class Accounts {
    private static final Set<String> SELF_CHOSEN_ROLES = Set.of(Roles.CUSTOMER, Roles.FARM_OWNER, Roles.HUB_OWNER, Roles.VENDOR, Roles.RIDER);
    /** Every place that refers to a user, for when a user gets a new id. */
    private static final List<String> USER_REFERENCES = List.of("products.vendor_id", "shops.vendor_id",
            "farms.owner_id", "farms.vendor_id", "orders.customer_id", "orders.delivery_boy_id", "notifications.user_id",
            "farm_bookings.user_id", "farm_bookings.customer_id", "farm_bookings.vendor_id", "farm_reviews.user_id",
            "farm_subscriptions.vendor_id", "vendor_payouts.vendor_id", "carts.user_id");

    private final Db db;

    public Accounts(Db db) {
        this.db = db;
    }

    public Row byId(String id) {
        return db.first("SELECT * FROM users WHERE id = ?", id);
    }

    public Row byEmail(String email) {
        return db.first("SELECT * FROM users WHERE LOWER(email) = LOWER(?)", email);
    }

    public Row byPhone(String rawPhone) {
        String normalized = phone(rawPhone);
        String digits = normalized.replace("+", "");
        if (digits.length() < 7) {
            return null;
        }
        Row exact = db.first("SELECT * FROM users WHERE REGEXP_REPLACE(COALESCE(phone, ''), '[^0-9]', '', 'g') = ? LIMIT 1",
                digits);
        if (exact != null) {
            return exact;
        }
        if (digits.length() >= 10) {
            String last10 = digits.substring(digits.length() - 10);
            return db.first(
                    "SELECT * FROM users WHERE RIGHT(REGEXP_REPLACE(COALESCE(phone, ''), '[^0-9]', '', 'g'), 10) = ? LIMIT 1",
                    last10);
        }
        return null;
    }

    public Row byIdOrEmail(String idOrEmail) {
        return db.first("SELECT * FROM users WHERE id = ? OR LOWER(email) = LOWER(?) ORDER BY (id = ?) DESC LIMIT 1",
                idOrEmail, idOrEmail, idOrEmail);
    }

    public Row create(String id, String email, String name, String role, String phone) {
        return db.first("""
                INSERT INTO users (id, email, display_name, role, phone, addresses, shops)
                VALUES (?, ?, ?, ?, ?, '[]', '[]') RETURNING *""",
                id, email, name, SELF_CHOSEN_ROLES.contains(role) ? role : Roles.CUSTOMER, phone);
    }

    /** The profile of someone who has just signed in. */
    @Transactional
    public Row afterLogin(Jwt claims) {
        String id = claims.getSubject();
        Row user = byId(id);
        if (user != null) {
            return user;
        }
        String email = claims.getClaimAsString("email");
        if (email == null) {
            throw ApiException.badRequest("This account has no email address.");
        }
        Row sameEmail = byEmail(email);
        if (sameEmail == null) {
            String name = claims.getClaimAsString("name");
            return create(id, email.toLowerCase(), name == null ? email.split("@")[0] : name, Roles.CUSTOMER, "");
        }
        // Signing up proves nothing about the address, so it must not give access to an older profile.
        if (!Boolean.TRUE.equals(claims.getClaimAsBoolean("email_verified"))) {
            throw ApiException.conflict("Please use \"Forgot password\" once to confirm that this email address is yours.");
        }
        changeId(sameEmail.text("id"), id);
        return byId(id);
    }

    /** For profiles from before Keycloak, or after Keycloak lost its users. */
    @Transactional
    public void changeId(String oldId, String newId) {
        db.update("DELETE FROM carts WHERE user_id = ?", newId);
        db.update("UPDATE users SET id = ? WHERE id = ?", newId, oldId);
        for (String reference : USER_REFERENCES) {
            String table = reference.substring(0, reference.indexOf('.'));
            String column = reference.substring(reference.indexOf('.') + 1);
            db.update("UPDATE " + table + " SET " + column + " = ? WHERE " + column + " = ?", newId, oldId);
        }
        db.update("""
                UPDATE orders SET items = (
                    SELECT jsonb_agg(CASE WHEN item->>'vendorId' = ? THEN jsonb_set(item, '{vendorId}', to_jsonb(?::text)) ELSE item END ORDER BY n)
                    FROM jsonb_array_elements(items) WITH ORDINALITY AS entries (item, n))
                WHERE jsonb_typeof(items) = 'array' AND items @> jsonb_build_array(jsonb_build_object('vendorId', ?::text))""",
                oldId, newId, oldId);
    }

    /** Changes only what is in the request. */
    @Transactional
    public Row update(User caller, String userId, JsonNode change) {
        Row user = byId(userId);
        if (user == null) {
            throw ApiException.notFound("User");
        }
        String email = Json.text(change, "email");
        if (email != null && !email.equalsIgnoreCase(user.text("email"))) {
            throw ApiException.badRequest("Please verify your new email address with the code first.");
        }
        String name = Json.text(change, "displayName");
        String phone = change.hasNonNull("phone") ? phone(change.get("phone").asString()) : null;
        String photo = change.hasNonNull("photoURL") ? change.get("photoURL").asString() : null;
        JsonNode addresses = change.path("addresses").isArray() ? change.get("addresses") : null;
        db.update("""
                UPDATE users SET display_name = COALESCE(?, display_name), photo_url = COALESCE(?, photo_url),
                    addresses = COALESCE(?::jsonb, addresses),
                    phone_verified = phone_verified AND COALESCE(? = phone, true), phone = COALESCE(?, phone)
                WHERE id = ?""", name, photo, addresses, phone, phone, userId);

        JsonNode bank = change.path("bankDetails").isObject() ? change.get("bankDetails") : null;
        JsonNode shops = change.path("shops").isArray() ? change.get("shops") : null;
        if (bank != null || shops != null && !(shops.isEmpty() && user.array("shops").isEmpty())) {
            caller.require(Permission.MANAGE_SHOP);
        }
        if (bank != null) {
            db.update("UPDATE users SET bank_details = ?::jsonb WHERE id = ?", bank, userId);
            db.update("UPDATE shops SET bank_details = ?::jsonb WHERE vendor_id = ?", bank, userId);
        }
        if (shops != null) {
            saveShops(userId, shops, bank == null ? user.object("bank_details") : bank);
        }
        return byId(userId);
    }

    private void saveShops(String vendorId, JsonNode shops, JsonNode bank) {
        db.update("UPDATE users SET shops = ?::jsonb WHERE id = ?", shops, vendorId);
        var kept = new ArrayList<String>();
        for (JsonNode shop : shops) {
            String name = Json.textOr("Vendor Shop", shop, "shopName");
            String location = Json.textOr("", shop, "location");
            String id = Json.textOr("shop_" + vendorId + "_" + name.toLowerCase().replaceAll("[^a-z0-9]+", "_"), shop, "id");
            Object social = shop.path("socialLinks").isObject() ? shop.get("socialLinks") : Map.of();
            int saved = db.update("""
                    INSERT INTO shops (id, vendor_id, shop_name, location, gst_number, image, bank_details, social_links, lat, lng)
                    VALUES (?, ?, ?, ?, ?, ?, ?::jsonb, ?::jsonb, ?, ?)
                    ON CONFLICT (id) DO UPDATE SET shop_name = EXCLUDED.shop_name, location = EXCLUDED.location,
                        gst_number = EXCLUDED.gst_number, image = EXCLUDED.image, bank_details = EXCLUDED.bank_details,
                        social_links = EXCLUDED.social_links, lat = COALESCE(EXCLUDED.lat, shops.lat),
                        lng = COALESCE(EXCLUDED.lng, shops.lng)
                    WHERE shops.vendor_id = EXCLUDED.vendor_id""",
                    id, vendorId, name, location, Json.textOr("", shop, "gstNumber"), Json.textOr("", shop, "image"),
                    shop.path("bankDetails").isObject() ? shop.get("bankDetails") : bank, social,
                    degrees(shop, "lat", 90), degrees(shop, "lng", 180));
            if (saved == 0) {
                throw ApiException.conflict("Another vendor already uses the shop id " + id + ".");
            }
            kept.add(id);
            if (!location.isEmpty()) {
                db.update("UPDATE products SET shop_location = LEFT(?, 255) WHERE vendor_id = ? AND LOWER(vendor) = LOWER(?)",
                        location, vendorId, name);
            }
        }
        db.update("DELETE FROM shops WHERE vendor_id = ? AND NOT (?::jsonb @> to_jsonb(id))", vendorId, kept);
    }

    /** The JSON the web app uses for the signed-in user and for the admin's user list. */
    public static Map<String, Object> json(Row user) {
        return Json.map(
                "id", user.text("id"), "uid", user.text("id"), "email", user.text("email"),
                "displayName", user.text("display_name"), "role", user.text("role", Roles.CUSTOMER),
                "photoURL", user.text("photo_url", ""), "phone", user.text("phone", ""),
                "emailVerified", user.flag("email_verified"), "phoneVerified", user.flag("phone_verified"),
                "shops", user.array("shops"), "addresses", user.array("addresses"),
                "bankDetails", user.object("bank_details"), "farmSubscription", user.object("farm_subscription"),
                "permissions", user.json("permissions") == null ? null : Roles.clean(user.json("permissions")),
                "createdAt", user.time("created_at"));
    }

    /** What visitors may know about a shop. */
    static ObjectNode publicShop(JsonNode shop) {
        var visible = (ObjectNode) shop.deepCopy();
        visible.remove(List.of("bankDetails", "gstNumber"));
        return visible;
    }

    static String phone(String text) {
        return text == null ? "" : text.replaceAll("[^\\d+]", "");
    }

    private static Double degrees(JsonNode shop, String field, int limit) {
        BigDecimal number = Json.number(shop, field);
        return number == null || Math.abs(number.doubleValue()) > limit ? null : number.doubleValue();
    }
}
