package com.fresveg.marketplace.order;

import com.fresveg.marketplace.account.VendorBank;
import com.fresveg.marketplace.notification.Notifications;
import com.fresveg.marketplace.payment.Payouts;
import com.fresveg.marketplace.security.Permission;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Ids;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;

/** Placing orders, and moving them from the vendor through the rider to the customer. */
@Component
public class Orders {
    public static final String CASH = "Cash on Delivery";
    public static final String BANK_TRANSFER = "Vendor Bank Transfer";
    public static final String PAYSTACK = "Paystack";
    private static final Set<String> STATUSES =
            Set.of("pending", "confirmed", "processing", "dispatched", "delivered", "cancelled");
    private static final Set<String> RIDER_STEPS = Set.of("accepted", "picked_up", "out_for_delivery", "delivered");

    /** With the shop of the first item, for orders that were stored without its position. */
    private static final String SELECT = """
            SELECT o.*, shop.shop_name, shop.location AS shop_location, shop.lat AS shop_lat, shop.lng AS shop_lng,
                shop.phone AS shop_phone
            FROM orders o
            LEFT JOIN LATERAL (
                SELECT s.shop_name, s.location, s.lat, s.lng, u.phone
                FROM shops s LEFT JOIN users u ON u.id = s.vendor_id
                WHERE s.vendor_id = o.items->0->>'vendorId'
                    OR LOWER(s.shop_name) = LOWER(COALESCE(o.items->0->>'shop', o.items->0->>'vendor'))
                ORDER BY (s.vendor_id = o.items->0->>'vendorId') DESC NULLS LAST,
                    (LOWER(s.shop_name) = LOWER(COALESCE(o.items->0->>'shop', o.items->0->>'vendor'))) DESC NULLS LAST
                LIMIT 1) shop ON true
            """;

    private final Db db;
    private final Pricing pricing;
    private final Notifications notifications;
    private final Payouts payouts;
    private final VendorBank vendorBank;

    Orders(Db db, Pricing pricing, Notifications notifications, Payouts payouts, VendorBank vendorBank) {
        this.db = db;
        this.pricing = pricing;
        this.notifications = notifications;
        this.payouts = payouts;
        this.vendorBank = vendorBank;
    }

    /** Null when there is no such order. */
    public Row byId(String id) {
        return db.first(SELECT + "WHERE o.order_id = ?", id);
    }

    List<Row> ofCustomer(String customerId) {
        return db.list(SELECT + "WHERE o.customer_id = ? ORDER BY o.timestamp DESC", customerId);
    }

    /** All for administrators, those with their products for vendors, open and own deliveries for riders. */
    List<Row> toHandle(User user) {
        if (user.isAdmin()) {
            return db.list(SELECT + "ORDER BY o.timestamp DESC");
        }
        boolean rider = user.can(Permission.DELIVER);
        return db.list(SELECT + """
                WHERE o.items @> jsonb_build_array(jsonb_build_object('vendorId', ?::text))
                    OR ? AND (o.delivery_boy_id = ?
                        OR o.status = 'processing' AND o.delivery_status = 'requested' AND o.delivery_boy_id IS NULL)
                ORDER BY o.timestamp DESC""", user.id(), rider, user.id());
    }

    /** @param paystackReference only for payments with Paystack, which confirm the order later */
    @Transactional
    public Row place(User user, JsonNode body, String paystackReference) {
        user.require(Permission.PLACE_ORDERS);
        List<Pricing.Line> lines = pricing.price(body.get("items"), user);
        BigDecimal total = Pricing.total(lines).setScale(2, RoundingMode.HALF_UP);
        requireExpectedTotal(total, Json.number(body, "total"));
        String address = Json.text(body, "address");
        if (address == null) {
            throw ApiException.badRequest("Please choose a delivery address.");
        }
        boolean online = paystackReference != null;
        boolean bank = !online && Json.textOr("", body, "paymentMethod").toLowerCase().contains("bank");
        takeFromStock(lines, online);

        Map<String, Object> first = lines.getFirst().json();
        Coordinates shop = Coordinates.of((Double) first.get("shopLat"), (Double) first.get("shopLng"));
        Coordinates customer = Coordinates.of(body.get("deliveryCoords"));
        Map<String, Object> shopJson = shop == null ? null : Json.map("lat", shop.lat(), "lng", shop.lng(),
                "shopName", first.get("vendor"), "location", first.get("shopLocation"));
        Map<String, Object> details = online ? Json.map("gateway", PAYSTACK, "reference", paystackReference,
                "initiatedAt", Instant.now()) : bank ? bankTransfer(body, lines.getFirst()) : Map.of();

        String requestedId = Json.textOr("", body, "orderId");
        String id = requestedId.matches("ORD-[0-9A-Za-z-]{1,60}") ? requestedId : "ORD-" + System.currentTimeMillis() + "-" + Ids.hex();
        int inserted = db.update("""
                INSERT INTO orders (order_id, customer_id, customer_name, customer_email, customer_phone, vendor_phone, items,
                    total, address, payment_method, status, payment_details, payment_status, vendor_coords, delivery_coords,
                    rider_earning)
                VALUES (?, ?, ?, ?, ?, ?, ?::jsonb, ?, ?, ?, 'pending', ?::jsonb, ?, ?::jsonb, ?::jsonb, ?)
                ON CONFLICT (order_id) DO NOTHING""",
                id, user.id(), user.name(), user.email(), Json.textOr(user.phone(), body, "customerPhone"),
                first.getOrDefault("vendorPhone", ""), lines.stream().map(Pricing.Line::json).toList(), total, address,
                online ? PAYSTACK : bank ? BANK_TRANSFER : CASH, details, bank ? "pending_verification" : "pending",
                shopJson, customer == null ? null : body.get("deliveryCoords"),
                Coordinates.riderEarning(total, shop, customer));
        if (inserted == 0) {
            throw ApiException.conflict("This order was already placed. See your orders in the profile.");
        }
        if (!online) {
            notifications.send(user.id(), "order", "📦 Order Placed Successfully",
                    "Your order #%s for ₦%s has been placed successfully.".formatted(id, total), "/profile?tab=orders");
        }
        if (bank) {
            notifications.send(lines.getFirst().vendorId(), "order", "💳 New Bank Transfer Order Received",
                    "Order #%s of ₦%s received with reference: %s. Please check your bank account and verify payment."
                            .formatted(id, total, details.get("utrNumber")), "/profile?tab=orders");
        }
        return byId(id);
    }

    /** So that nobody pays an amount they have not seen. */
    public static void requireExpectedTotal(BigDecimal total, BigDecimal shown) {
        if (shown != null && total.subtract(shown).abs().compareTo(new BigDecimal("0.01")) > 0) {
            throw ApiException.conflict("The price has changed. The total is now ₦" + total + ". Please check it and try again.");
        }
    }

    private void takeFromStock(List<Pricing.Line> lines, boolean onlyCheck) {
        for (Pricing.Line line : lines) {
            if (line.productId() == null) {
                continue;
            }
            int found = onlyCheck
                    ? db.list("SELECT id FROM products WHERE id = ? AND COALESCE(stock_quantity, 100) >= ?",
                            line.productId(), line.quantity()).size()
                    : db.update("""
                            UPDATE products SET stock_quantity = COALESCE(stock_quantity, 100) - ?
                            WHERE id = ? AND COALESCE(stock_quantity, 100) >= ?""",
                            line.quantity(), line.productId(), line.quantity());
            if (found == 0) {
                throw ApiException.conflict("There is not enough " + line.json().get("name")
                        + " in stock. Please reduce the quantity in your cart.");
            }
        }
    }

    private Map<String, Object> bankTransfer(JsonNode body, Pricing.Line first) {
        JsonNode details = body.path("paymentDetails");
        String reference = Json.text(details, "utrNumber");
        if (reference == null) {
            throw ApiException.badRequest("Please enter the reference of your bank transfer.");
        }
        return Json.map("paymentType", "vendor_bank_transfer", "utrNumber", reference,
                "vendorBank", vendorBank.of(first.vendorId()), "note", Json.textOr("", details, "note"), "paidAt", Instant.now());
    }

    /** After Paystack has confirmed the payment. The caller holds a lock on the row. */
    public void markPaid(Row order, Map<String, Object> payment) {
        String id = order.text("order_id");
        db.update("""
                UPDATE orders SET payment_status = 'paid', status = 'confirmed',
                    payment_details = COALESCE(payment_details, '{}') || ?::jsonb
                WHERE order_id = ?""", payment, id);
        for (JsonNode item : order.array("items")) {
            db.update("UPDATE products SET stock_quantity = GREATEST(0, COALESCE(stock_quantity, 100) - ?) WHERE id = ?",
                    Json.integer(item, "quantity"), Json.text(item, "id"));
        }
        db.update("UPDATE carts SET items = '[]' WHERE user_id = ?", order.text("customer_id"));
        notifications.send(order.text("customer_id"), "order", "✅ Payment Received via Paystack",
                "Your order #%s of ₦%s has been verified and confirmed.".formatted(id, order.number("total")), "/order/" + id);
        payouts.record(id);
    }

    /** The vendor, who received a direct bank transfer, confirms it. */
    @Transactional
    public Row confirmBankTransfer(User user, String id) {
        Row order = lock(id);
        if (!user.isAdmin() && !user.id().equals(payee(order))) {
            throw ApiException.forbidden();
        }
        if (PAYSTACK.equals(order.text("payment_method"))) {
            throw ApiException.conflict("Paystack confirms this payment.");
        }
        if ("paid".equals(order.text("payment_status"))) {
            return byId(id);
        }
        db.update("""
                UPDATE orders SET payment_status = 'paid', status = CASE WHEN status = 'pending' THEN 'confirmed' ELSE status END
                WHERE order_id = ?""", id);
        notifications.send(order.text("customer_id"), "order", "✅ Bank Payment Verified by Vendor!",
                "The vendor has confirmed receipt of your direct bank transfer for order #" + id + ". Your order is now confirmed!",
                "/profile?tab=orders");
        payouts.record(id);
        return byId(id);
    }

    @Transactional
    public Row changeStatus(User user, String id, JsonNode body) {
        Row order = lock(id);
        String status = Json.text(body, "status");
        String delivery = Json.text(body, "deliveryStatus");
        if (user.isAdmin()) {
            if (status != null && !STATUSES.contains(status)
                    || delivery != null && !RIDER_STEPS.contains(delivery) && !delivery.equals("requested")) {
                throw ApiException.badRequest("Unknown status.");
            }
            db.update("""
                    UPDATE orders SET status = COALESCE(?, status), delivery_status = COALESCE(?, delivery_status),
                        rider_earning = COALESCE(?, rider_earning) WHERE order_id = ?""",
                    status, delivery, Json.number(body, "riderEarning"), id);
        } else if (user.can(Permission.DELIVER) && user.id().equals(order.text("delivery_boy_id"))) {
            continueDelivery(order, delivery);
        } else if (user.can(Permission.DELIVER) && "accepted".equals(delivery)) {
            if (!isOpenDelivery(order)) {
                throw ApiException.conflict("Another delivery partner has already accepted this order.");
            }
            db.update("""
                    UPDATE orders SET status = 'dispatched', delivery_status = 'accepted', delivery_boy_id = ?,
                        delivery_boy_name = ?, delivery_boy_phone = ? WHERE order_id = ?""", user.id(), user.name(), user.phone(), id);
        } else if (isVendor(user, order)) {
            prepare(order, status, delivery);
        } else {
            throw ApiException.forbidden();
        }
        Row changed = byId(id);
        notifyCustomer(order, changed);
        return changed;
    }

    private void prepare(Row order, String status, String delivery) {
        boolean known = "confirmed".equals(status) && delivery == null
                || "processing".equals(status) && (delivery == null || delivery.equals("requested"));
        if (!known) {
            throw ApiException.badRequest("Vendors can confirm an order, prepare it and request a delivery.");
        }
        if (!Set.of("pending", "confirmed", "processing").contains(order.text("status", "pending"))) {
            throw ApiException.conflict("This order can no longer be changed.");
        }
        if (PAYSTACK.equals(order.text("payment_method")) && !"paid".equals(order.text("payment_status"))) {
            throw ApiException.conflict("The customer has not paid this order yet.");
        }
        db.update("UPDATE orders SET status = ?, delivery_status = COALESCE(?, delivery_status) WHERE order_id = ?",
                status, delivery, order.text("order_id"));
    }

    private void continueDelivery(Row order, String step) {
        if (step == null || !RIDER_STEPS.contains(step)) {
            throw ApiException.badRequest("Unknown delivery status.");
        }
        if (!"dispatched".equals(order.text("status"))) {
            throw ApiException.conflict("This delivery is already finished.");
        }
        db.update("UPDATE orders SET status = ?, delivery_status = ? WHERE order_id = ?",
                step.equals("delivered") ? "delivered" : "dispatched", step, order.text("order_id"));
    }

    private void notifyCustomer(Row before, Row after) {
        String step = after.text("delivery_status", "");
        if (step.equals(before.text("delivery_status", ""))) {
            return;
        }
        String id = after.text("order_id");
        if (step.equals("delivered")) {
            notifications.send(after.text("customer_id"), "order", "✅ Order Delivered!",
                    "Your order #" + id + " has been delivered. Thank you for choosing FresVeg!", "/order/" + id);
        } else if (step.equals("picked_up") || step.equals("out_for_delivery")) {
            notifications.send(after.text("customer_id"), "order", "🛵 Order Picked Up & On the Way",
                    "Your order #" + id + " has been picked up by " + after.text("delivery_boy_name", "our delivery partner")
                            + " and is heading to your address!", "/order/" + id);
        }
    }

    @Transactional
    public Map<String, Object> updateLocation(User user, String id, JsonNode body) {
        Row order = lock(id);
        boolean delivering = user.can(Permission.DELIVER) && user.id().equals(order.text("delivery_boy_id"))
                && "dispatched".equals(order.text("status"));
        if (!delivering && !user.isAdmin()) {
            throw ApiException.forbidden();
        }
        Coordinates position = Coordinates.of(body);
        if (position == null) {
            throw ApiException.badRequest("A valid position is required.");
        }
        Map<String, Object> location = Json.map("lat", position.lat(), "lng", position.lng(),
                "accuracy", Json.number(body, "accuracy"), "heading", Json.number(body, "heading"),
                "speed", Json.number(body, "speed"), "updatedAt", Instant.now());
        db.update("UPDATE orders SET delivery_boy_location = ?::jsonb WHERE order_id = ?", location, id);
        return location;
    }

    boolean mayRead(User user, Row order) {
        return user.isAdmin() || user.id().equals(order.text("customer_id")) || isVendor(user, order)
                || user.can(Permission.DELIVER) && (user.id().equals(order.text("delivery_boy_id")) || isOpenDelivery(order));
    }

    /** The order as this person may see it. Riders get the customer's phone number only after accepting. */
    static Map<String, Object> json(Row order, User viewer) {
        BigDecimal total = order.number("total");
        List<JsonNode> items = order.array("items").valueStream().toList();
        JsonNode first = items.isEmpty() ? null : items.getFirst();
        JsonNode stored = order.json("vendor_coords");
        Coordinates customer = Coordinates.of(order.json("delivery_coords"));
        Coordinates shop = Coordinates.of(stored);
        if (shop == null && first != null && first.hasNonNull("shopLat")) {
            shop = Coordinates.of(Json.number(first, "shopLat") == null ? null : Json.number(first, "shopLat").doubleValue(),
                    Json.number(first, "shopLng") == null ? null : Json.number(first, "shopLng").doubleValue());
        }
        if (shop == null) {
            shop = Coordinates.of((Double) order.get("shop_lat"), (Double) order.get("shop_lng"));
        }
        String location = Json.textOr(Json.textOr(order.text("shop_location", ""), first, "shopLocation"), stored, "location");
        Map<String, Object> vendor = shop == null && location.isEmpty() ? null
                : Json.map("shopName", Json.textOr(order.text("shop_name", "Vendor Shop"), first, "vendor"), "location", location);
        if (shop != null) {
            vendor.put("lat", shop.lat());
            vendor.put("lng", shop.lng());
        }
        String vendorPhone = order.text("vendor_phone", Json.textOr(order.text("shop_phone", ""), first, "vendorPhone"));
        if (first instanceof ObjectNode item) {
            // Older orders were stored without these.
            item.put("vendorPhone", vendorPhone).put("shopLocation", location);
            if (shop != null) {
                item.put("shopLat", shop.lat()).put("shopLng", shop.lng());
            }
        }
        Coordinates rider = Coordinates.of(order.json("delivery_boy_location"));

        boolean customerOrVendor = viewer.isAdmin() || viewer.id().equals(order.text("customer_id")) || isVendor(viewer, order);
        boolean contact = customerOrVendor || viewer.id().equals(order.text("delivery_boy_id"));
        return Json.map(
                "id", order.text("order_id"), "orderId", order.text("order_id"), "customerId", order.text("customer_id"),
                "customerName", order.text("customer_name"),
                "customerEmail", customerOrVendor ? order.text("customer_email", "") : "",
                "customerPhone", contact ? order.text("customer_phone", "") : "",
                "vendorPhone", vendorPhone,
                "items", items, "total", total,
                "riderEarning", order.number("rider_earning", Coordinates.riderEarning(total, shop, customer)),
                "address", order.text("address"), "paymentMethod", order.text("payment_method"),
                "paymentStatus", order.text("payment_status", "pending"),
                "paymentDetails", customerOrVendor ? order.object("payment_details") : Map.of(),
                "status", order.text("status"), "deliveryStatus", order.text("delivery_status"),
                "deliveryBoyId", order.text("delivery_boy_id"), "deliveryBoyName", order.text("delivery_boy_name"),
                "deliveryBoyPhone", order.text("delivery_boy_phone"),
                "deliveryBoyLocation", rider == null ? Map.of() : order.json("delivery_boy_location"),
                "vendorCoords", vendor, "deliveryCoords", customer == null ? null : order.json("delivery_coords"),
                "timestamp", order.time("timestamp"));
    }

    private Row lock(String id) {
        Row order = db.first("SELECT * FROM orders WHERE order_id = ? FOR UPDATE", id);
        if (order == null) {
            throw ApiException.notFound("Order");
        }
        return order;
    }

    private static boolean isOpenDelivery(Row order) {
        return "processing".equals(order.text("status")) && "requested".equals(order.text("delivery_status"))
                && order.text("delivery_boy_id", "").isEmpty();
    }

    private static boolean isVendor(User user, Row order) {
        return order.array("items").valueStream().anyMatch(item -> user.id().equals(Json.text(item, "vendorId")));
    }

    /** The checkout page shows the bank account of the first item's vendor. */
    private static String payee(Row order) {
        return Json.text(order.array("items").get(0), "vendorId");
    }
}
