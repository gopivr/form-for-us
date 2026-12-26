package com.fresveg.marketplace.account;

import com.fresveg.marketplace.security.CurrentUser;
import com.fresveg.marketplace.security.Permission;
import com.fresveg.marketplace.security.Roles;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

/** Profiles, the vendor details needed to pay by bank transfer, and user administration. */
@RestController
@RequestMapping("/api/auth")
class UserController {
    private final Accounts accounts;
    private final Roles roles;
    private final CurrentUser currentUser;
    private final VendorBank vendorBank;
    private final Db db;

    UserController(Accounts accounts, Roles roles, CurrentUser currentUser, VendorBank vendorBank, Db db) {
        this.accounts = accounts;
        this.roles = roles;
        this.currentUser = currentUser;
        this.vendorBank = vendorBank;
        this.db = db;
    }

    @GetMapping("/me")
    Map<String, Object> me() {
        return Accounts.json(accounts.byId(currentUser.get().id()));
    }

    @GetMapping("/user/{id}")
    Map<String, Object> profile(@PathVariable String id) {
        selfOrUserAdmin(id);
        Row user = accounts.byId(id);
        if (user == null) {
            throw ApiException.notFound("User");
        }
        return Accounts.json(user);
    }

    @PutMapping("/user/{id}")
    Map<String, Object> updateProfile(@PathVariable String id, @RequestBody JsonNode body) {
        return Accounts.json(accounts.update(selfOrUserAdmin(id), id, body));
    }

    @GetMapping("/public-shops")
    Map<String, Object> publicShops() {
        Map<String, Object> shops = Json.map();
        for (Row user : db.list("SELECT id, shops FROM users WHERE jsonb_typeof(shops) = 'array' AND shops <> '[]'")) {
            shops.put(user.text("id"), user.array("shops").valueStream().filter(JsonNode::isObject)
                    .map(Accounts::publicShop).toList());
        }
        return shops;
    }

    /** Where to transfer the money for an order. */
    @GetMapping("/vendor-bank-details")
    Map<String, Object> vendorBankDetails(@RequestParam(required = false) String vendorId,
            @RequestParam(required = false) String shopName) {
        currentUser.get();
        Row vendor = vendorId == null ? null : accounts.byId(vendorId);
        if (vendor == null && shopName != null) {
            Row shop = db.first("SELECT vendor_id FROM shops WHERE LOWER(shop_name) = LOWER(?) ORDER BY created_at LIMIT 1", shopName.strip());
            vendor = shop == null ? null : accounts.byId(shop.text("vendor_id"));
        }
        if (vendor == null) {
            return Json.map("vendorId", "default_vendor", "vendorName", "FresVeg Partner Vendor", "bankDetails", vendorBank.of(null));
        }
        return Json.map("vendorId", vendor.text("id"), "vendorName", vendor.text("display_name"),
                "email", vendor.text("email"), "phone", vendor.text("phone"), "bankDetails", vendorBank.of(vendor.text("id")));
    }

    @GetMapping("/users")
    List<Map<String, Object>> users() {
        currentUser.get().require(Permission.ADMIN_USERS);
        return db.list("SELECT * FROM users ORDER BY created_at DESC").stream().map(Accounts::json).toList();
    }

    @PutMapping("/users/{id}/role")
    Map<String, Object> changeRole(@PathVariable String id, @RequestBody JsonNode body) {
        String role = Json.text(body, "role");
        if (role == null || !Roles.ROLES.containsKey(role)) {
            throw ApiException.badRequest("The role must be one of: " + String.join(", ", Roles.ROLES.keySet()) + ".");
        }
        otherUser(id);
        db.update("UPDATE users SET role = ? WHERE id = ?", role, id);
        return Json.map("success", true, "id", id, "uid", id, "role", role);
    }

    /** permissions: null means the defaults of the role. */
    @PutMapping("/users/{id}/permissions")
    Map<String, Object> changePermissions(@PathVariable String id, @RequestBody JsonNode body) {
        JsonNode list = body.get("permissions");
        if (list == null || !list.isNull() && !list.isArray()) {
            throw ApiException.badRequest("Permissions must be a list or null.");
        }
        Row user = otherUser(id);
        List<String> permissions = list.isNull() ? null : Roles.clean(list);
        db.update("UPDATE users SET permissions = ?::jsonb WHERE id = ?", permissions, id);
        return Json.map("success", true, "uid", id, "id", id, "role", user.text("role"), "permissions", permissions);
    }

    @GetMapping("/roles-permissions")
    Map<String, Object> rolesAndPermissions() {
        currentUser.get();
        return Json.map("roles", Roles.ROLES, "permissionsCatalog", Roles.PERMISSIONS,
                "rolePermissions", roles.current(), "defaults", Roles.DEFAULTS);
    }

    @PutMapping("/roles-permissions")
    Map<String, Object> changeRolePermissions(@RequestBody JsonNode body) {
        currentUser.get().require(Permission.ADMIN_USERS);
        if (!body.path("rolePermissions").isObject()) {
            throw ApiException.badRequest("rolePermissions is required.");
        }
        return Json.map("success", true, "rolePermissions", roles.change(body.get("rolePermissions")));
    }

    private User selfOrUserAdmin(String id) {
        User user = currentUser.get();
        return user.id().equals(id) ? user : user.require(Permission.ADMIN_USERS);
    }

    /** Nobody can change their own rights, so an administrator cannot lock themselves out. */
    private Row otherUser(String id) {
        if (currentUser.get().require(Permission.ADMIN_USERS).id().equals(id)) {
            throw ApiException.badRequest("You cannot change your own role or permissions.");
        }
        Row user = accounts.byId(id);
        if (user == null) {
            throw ApiException.notFound("User");
        }
        return user;
    }
}
