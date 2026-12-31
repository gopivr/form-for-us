package com.fresveg.marketplace.security;

import com.fresveg.marketplace.support.Db;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;

/** Roles, permissions, and which role has which permissions. Administrators can change the last one. */
@Component
public class Roles {
    public static final String ADMIN = "admin";
    public static final String CUSTOMER = "customer";
    public static final String VENDOR = "vendor";
    public static final String FARM_OWNER = "farm_owner";
    public static final String HUB_OWNER = "hub_owner";
    public static final String RIDER = "delivery_person";

    public record PermissionInfo(String key, String label, String category, String description) {}

    public record RoleInfo(String label, String description) {}

    public static final List<PermissionInfo> PERMISSIONS = List.of(
            new PermissionInfo("marketplace:browse", "Browse Marketplace", "Marketplace",
                    "Browse catalog items, storefronts, and farm listings"),
            new PermissionInfo("orders:place", "Place Orders", "Marketplace",
                    "Add items to cart and complete order checkout"),
            new PermissionInfo("farms:book", "Book Farm Visits", "Marketplace",
                    "Reserve farm visits and submit visitor reviews"),
            new PermissionInfo("shop:manage", "Manage Shops", "Vendor Operations",
                    "Create and update storefronts, locations, and bank details"),
            new PermissionInfo("catalog:manage", "Manage Products", "Vendor Operations",
                    "Add, edit, price, and control catalog stock quantities"),
            new PermissionInfo("farms:manage", "Manage Farms", "Vendor Operations",
                    "Register farm listings, visit pricing, and listing plans"),
            new PermissionInfo("payouts:view", "View Vendor Payouts", "Vendor Operations",
                    "Monitor shop revenue, deductions, and settlement history"),
            new PermissionInfo("delivery:fulfill", "Fulfill Deliveries", "Logistics",
                    "Accept dispatches, share live GPS, and mark orders delivered"),
            new PermissionInfo("admin:analytics", "View Analytics Board", "Administration",
                    "Access platform KPIs, revenue, shops, and farms board"),
            new PermissionInfo("admin:users", "Manage Users & RBAC", "Administration",
                    "Assign user roles and customize role or user permissions"),
            new PermissionInfo("admin:categories", "Manage Categories", "Administration",
                    "Create, update, and remove product categories"),
            new PermissionInfo("admin:content", "Edit Home Content", "Administration",
                    "Update storefront homepage sections, banners, and copy"),
            new PermissionInfo("admin:payouts", "Manage Commissions & Payouts", "Administration",
                    "Adjust platform commission rate and disburse vendor payouts"));

    public static final Map<String, RoleInfo> ROLES = ordered(
            Map.entry("customer", new RoleInfo("Customer",
                    "Browse marketplace, place orders, and book farm visits")),
            Map.entry("farm_owner", new RoleInfo("Farm Owner",
                    "List farm visits, rooms, eco tents, and welcome customers directly")),
            Map.entry("hub_owner", new RoleInfo("Produce Hub Owner",
                    "Operate produce hubs, manage catalog products, and fulfill orders")),
            Map.entry("vendor", new RoleInfo("Vendor",
                    "Operate storefronts, manage catalog products, farms, and payouts")),
            Map.entry("delivery_person", new RoleInfo("Delivery Partner",
                    "Fulfill customer orders and update live delivery tracking")),
            Map.entry("admin", new RoleInfo("Admin",
                    "Full administrative access to analytics, RBAC, catalog, and payouts")));

    public static final Map<String, List<String>> DEFAULTS = ordered(
            Map.entry(CUSTOMER, List.of("marketplace:browse", "orders:place", "farms:book")),
            Map.entry(FARM_OWNER, List.of("marketplace:browse", "orders:place", "farms:book", "farms:manage", "payouts:view")),
            Map.entry(HUB_OWNER, List.of("marketplace:browse", "orders:place", "farms:book", "shop:manage", "catalog:manage", "payouts:view")),
            Map.entry(VENDOR, List.of("marketplace:browse", "orders:place", "farms:book", "shop:manage", "catalog:manage", "farms:manage", "payouts:view")),
            Map.entry(RIDER, List.of("marketplace:browse", "delivery:fulfill")),
            Map.entry(ADMIN, PERMISSIONS.stream().map(PermissionInfo::key).toList()));

    private final Db db;

    public Roles(Db db) {
        this.db = db;
    }

    public Map<String, List<String>> current() {
        var row = db.first("SELECT value FROM platform_settings WHERE key = 'role_permissions'");
        return merge(row == null ? null : row.json("value"), DEFAULTS);
    }

    /** Keeps the current permissions of roles that are not in the change. */
    public Map<String, List<String>> change(JsonNode change) {
        Map<String, List<String>> result = merge(change, current());
        // Otherwise nobody could undo it.
        if (!result.get(ADMIN).contains(Permission.ADMIN_USERS)) {
            var admin = new ArrayList<>(result.get(ADMIN));
            admin.add(Permission.ADMIN_USERS);
            result.put(ADMIN, admin);
        }
        db.update("""
                INSERT INTO platform_settings (key, value, updated_at) VALUES ('role_permissions', ?::jsonb, now())
                ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()""", result);
        return result;
    }

    /** Removes duplicates and permissions that do not exist. */
    public static List<String> clean(JsonNode list) {
        return list == null ? List.of() : list.valueStream().filter(JsonNode::isString).map(JsonNode::asString)
                .filter(key -> PERMISSIONS.stream().anyMatch(known -> known.key().equals(key))).distinct().toList();
    }

    static Map<String, List<String>> merge(JsonNode saved, Map<String, List<String>> fallback) {
        var result = new LinkedHashMap<String, List<String>>();
        for (String role : ROLES.keySet()) {
            JsonNode list = saved == null ? null : saved.get(role);
            result.put(role, list != null && list.isArray() ? clean(list) : fallback.get(role));
        }
        return result;
    }

    @SafeVarargs
    private static <V> Map<String, V> ordered(Map.Entry<String, V>... entries) {
        var map = new LinkedHashMap<String, V>();
        for (var entry : entries) {
            map.put(entry.getKey(), entry.getValue());
        }
        return java.util.Collections.unmodifiableMap(map);
    }
}
