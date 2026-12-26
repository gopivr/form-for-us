package com.fresveg.marketplace.admin;

import com.fresveg.marketplace.payment.Payouts;
import com.fresveg.marketplace.security.CurrentUser;
import com.fresveg.marketplace.security.Permission;
import com.fresveg.marketplace.security.Roles;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** The numbers and lists on the admin dashboard. */
@RestController
@RequestMapping("/api/auth/admin/analytics")
public class AnalyticsController {
    /** Orders that count: all but cancelled ones. */
    private static final String VALID_ORDER = "COALESCE(status, '') <> 'cancelled' AND COALESCE(delivery_status, '') <> 'cancelled'";
    private static final String IS_SUBSCRIBED = """
            COALESCE(u.farm_subscription->>'status' = 'active'
                AND u.farm_subscription->>'endDate' > to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS'), false)""";

    private final Db db;
    private final CurrentUser currentUser;
    private final Payouts payouts;

    AnalyticsController(Db db, CurrentUser currentUser, Payouts payouts) {
        this.db = db;
        this.currentUser = currentUser;
        this.payouts = payouts;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public Map<String, Object> analytics() {
        currentUser.get().require(Permission.ADMIN_ANALYTICS);
        List<Map<String, Object>> shops = shops();
        List<Map<String, Object>> farms = farms();
        return Json.map("overview", overview(shops, farms), "roleCounts", roleCounts(),
                "orderStatusBreakdown", rows("""
                        SELECT LOWER(COALESCE(delivery_status, status, 'pending')) AS status, COUNT(*) AS count
                        FROM orders GROUP BY 1 ORDER BY 2 DESC"""),
                "paymentMethodBreakdown", rows("""
                        SELECT COALESCE(NULLIF(payment_method, ''), 'Cash on Delivery') AS method, COUNT(*) AS count
                        FROM orders GROUP BY 1 ORDER BY 2 DESC"""),
                "categoryBreakdown", rows("""
                        SELECT COALESCE(NULLIF(category, ''), 'Uncategorized') AS name, COUNT(*) AS count
                        FROM products GROUP BY 1 ORDER BY 2 DESC"""),
                "shopsList", shops, "farmsList", farms,
                "recentOrders", rows("""
                        SELECT order_id AS "orderId", COALESCE(NULLIF(customer_name, ''), customer_email, 'Customer') AS "customerName",
                            total, COALESCE(delivery_status, status, 'pending') AS status,
                            COALESCE(payment_method, 'Cash on Delivery') AS "paymentMethod",
                            COALESCE(payment_status, 'pending') AS "paymentStatus", timestamp
                        FROM orders ORDER BY timestamp DESC LIMIT 8"""),
                "recentBookings", rows("""
                        SELECT b.id, b.farm_id AS "farmId", COALESCE(NULLIF(f.farm_name, ''), f.name, b.farm_name, b.farm_id) AS "farmName",
                            COALESCE(NULLIF(b.user_name, ''), b.user_email, 'Guest') AS "visitorName", b.visit_date AS "visitDate",
                            COALESCE(b.guests, 1) AS guests, COALESCE(b.total_price, 0) AS "totalPrice",
                            COALESCE(b.status, 'confirmed') AS status, b.created_at AS "createdAt"
                        FROM farm_bookings b LEFT JOIN farms f ON f.id = b.farm_id ORDER BY b.created_at DESC LIMIT 8"""));
    }

    private Map<String, Object> overview(List<Map<String, Object>> shops, List<Map<String, Object>> farms) {
        Row people = db.first("SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE jsonb_typeof(permissions) = 'array') AS custom FROM users");
        Row stock = db.first("""
                SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE COALESCE(stock_quantity, 0) BETWEEN 1 AND 10) AS low,
                    COUNT(*) FILTER (WHERE COALESCE(stock_quantity, 0) <= 0) AS out, (SELECT COUNT(*) FROM categories) AS categories
                FROM products""");
        Row orders = db.first("""
                SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE COALESCE(delivery_status, status) = 'delivered') AS delivered,
                    COUNT(*) FILTER (WHERE %1$s) AS valid, COALESCE(SUM(total) FILTER (WHERE %1$s), 0) AS revenue
                FROM orders""".formatted(VALID_ORDER));
        Row bookings = db.first("""
                SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE status = 'confirmed') AS confirmed,
                    COALESCE(SUM(guests) FILTER (WHERE status <> 'cancelled'), 0) AS guests,
                    COALESCE(SUM(total_price) FILTER (WHERE status <> 'cancelled'), 0) AS revenue
                FROM farm_bookings""");
        Row ledger = db.first("""
                SELECT COALESCE(SUM(commission_amount), 0) AS commission,
                    COALESCE(SUM(payout_amount) FILTER (WHERE payout_status IN ('completed', 'paid')), 0) AS disbursed,
                    COALESCE(SUM(payout_amount) FILTER (WHERE payout_status NOT IN ('completed', 'paid')), 0) AS pending
                FROM vendor_payouts""");
        Row subscriptions = db.first("""
                SELECT COUNT(*) FILTER (WHERE status = 'active' AND end_date > now()) AS active,
                    COALESCE(SUM(amount) FILTER (WHERE status NOT IN ('pending', 'rejected')), 0) AS revenue
                FROM farm_subscriptions""");
        long published = farms.stream().filter(farm -> Boolean.TRUE.equals(farm.get("isPublished"))).count();
        BigDecimal orderRevenue = orders.number("revenue");
        int validOrders = orders.integer("valid", 0);
        return Json.map(
                "totalUsers", people.get("total"), "customPermissionsCount", people.get("custom"),
                "totalShops", shops.size(), "totalFarms", farms.size(),
                "publishedFarms", published, "unpublishedFarms", farms.size() - published,
                "totalProducts", stock.get("total"), "lowStockProducts", stock.get("low"), "outOfStockProducts", stock.get("out"),
                "totalCategories", stock.get("categories"),
                "totalOrders", orders.get("total"), "deliveredOrders", orders.get("delivered"),
                "averageOrderValue", validOrders == 0 ? 0 : orderRevenue.divide(BigDecimal.valueOf(validOrders), 2, RoundingMode.HALF_UP),
                "totalBookings", bookings.get("total"), "confirmedBookings", bookings.get("confirmed"),
                "totalBookingGuests", bookings.get("guests"),
                "orderRevenue", orderRevenue, "bookingRevenue", bookings.number("revenue"),
                "subscriptionRevenue", subscriptions.number("revenue"),
                "totalGrossRevenue", orderRevenue.add(bookings.number("revenue")).add(subscriptions.number("revenue")),
                "commissionRate", payouts.commissionRate(), "totalCommission", ledger.number("commission"),
                "disbursedPayouts", ledger.number("disbursed"), "pendingPayouts", ledger.number("pending"),
                "activeSubscriptions", subscriptions.get("active"));
    }

    private Map<String, Object> roleCounts() {
        Map<String, Object> counts = Json.map();
        Roles.ROLES.keySet().forEach(role -> counts.put(role, 0));
        db.list("SELECT COALESCE(role, 'customer') AS role, COUNT(*) AS count FROM users GROUP BY 1")
                .forEach(row -> counts.put(row.text("role"), row.get("count")));
        return counts;
    }

    private List<Map<String, Object>> shops() {
        return rows("""
                SELECT s.id, s.shop_name AS "shopName", COALESCE(NULLIF(s.location, ''), 'Location pending') AS location,
                    s.vendor_id AS "vendorId", COALESCE(u.display_name, 'Vendor') AS "ownerName", COALESCE(u.email, '') AS "ownerEmail",
                    COALESCE(s.gst_number, '') AS "gstNumber",
                    COALESCE(s.bank_details->>'accountNumber', '') <> '' OR COALESCE(s.bank_details->>'upiId', '') <> '' AS "hasBankDetails",
                    EXISTS (SELECT 1 FROM jsonb_each_text(CASE WHEN jsonb_typeof(s.social_links) = 'object' THEN s.social_links ELSE '{}' END) link
                        WHERE link.value <> '') AS "hasSocialLinks",
                    (SELECT COUNT(*) FROM products p WHERE p.vendor_id = s.vendor_id) AS "productCount",
                    COALESCE(sales.orders, 0) AS "orderCount", ROUND(COALESCE(sales.revenue, 0), 2) AS revenue, s.created_at AS "createdAt"
                FROM shops s
                LEFT JOIN users u ON u.id = s.vendor_id
                LEFT JOIN (
                    SELECT item->>'vendorId' AS vendor_id, COUNT(DISTINCT order_id) AS orders,
                        SUM((item->>'price')::numeric * COALESCE((item->>'quantity')::numeric, 1)) AS revenue
                    FROM orders, jsonb_array_elements(CASE WHEN jsonb_typeof(items) = 'array' THEN items ELSE '[]' END) item
                    WHERE %s AND item->>'price' ~ '^[0-9]+(\\.[0-9]+)?$' AND COALESCE(item->>'quantity', '1') ~ '^[0-9]+$'
                    GROUP BY 1) sales ON sales.vendor_id = s.vendor_id
                ORDER BY s.created_at DESC""".formatted(VALID_ORDER));
    }

    private List<Map<String, Object>> farms() {
        return rows("""
                SELECT f.id, COALESCE(NULLIF(f.farm_name, ''), f.name) AS "farmName",
                    COALESCE(NULLIF(f.location, ''), 'Location pending') AS location,
                    COALESCE(NULLIF(f.owner_id, ''), f.vendor_id, '') AS "vendorId",
                    COALESCE(NULLIF(f.vendor_name, ''), f.vendor_email, 'Farm Host') AS "vendorName",
                    COALESCE(f.vendor_email, '') AS "vendorEmail",
                    COALESCE(NULLIF(f.cost_per_person, 0), f.price_per_person, 0) AS "costPerPerson",
                    COALESCE(f.cost_type, 'free') AS "costType", COALESCE(f.rating, 4.8) AS rating,
                    %1$s AS "isPublished", %1$s AS "isSubscribed",
                    COALESCE(visits.bookings, 0) AS "bookingCount", COALESCE(visits.guests, 0) AS "totalGuests",
                    COALESCE(visits.revenue, 0) AS "bookingRevenue", f.created_at AS "createdAt"
                FROM farms f
                LEFT JOIN users u ON u.id = COALESCE(NULLIF(f.owner_id, ''), f.vendor_id)
                LEFT JOIN (
                    SELECT farm_id, COUNT(*) AS bookings, SUM(guests) FILTER (WHERE status <> 'cancelled') AS guests,
                        SUM(total_price) FILTER (WHERE status <> 'cancelled') AS revenue
                    FROM farm_bookings GROUP BY 1) visits ON visits.farm_id = f.id
                ORDER BY f.created_at DESC""".formatted(IS_SUBSCRIBED));
    }

    private List<Map<String, Object>> rows(String sql) {
        return db.list(sql).stream().map(Row::columns).toList();
    }
}
