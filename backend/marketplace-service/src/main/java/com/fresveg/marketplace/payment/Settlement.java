package com.fresveg.marketplace.payment;

import com.fresveg.marketplace.farm.Bookings;
import com.fresveg.marketplace.order.Orders;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;

/**
 * Marks what was paid with Paystack as paid. The webhook and the page the customer returns to
 * both end up here, often at the same time, so each payment is locked and only counted once.
 */
@Component
public class Settlement {
    private static final Logger LOG = LoggerFactory.getLogger(Settlement.class);

    public record Target(String type, String id) {}

    private final Db db;
    private final Orders orders;
    private final Bookings bookings;
    private final Subscriptions subscriptions;

    Settlement(Db db, Orders orders, Bookings bookings, Subscriptions subscriptions) {
        this.db = db;
        this.orders = orders;
        this.bookings = bookings;
        this.subscriptions = subscriptions;
    }

    /** What the payment is for, or null when the reference was not created here. */
    Target find(String reference) {
        Row found = db.first("""
                SELECT 'order' AS type, order_id AS id FROM orders WHERE payment_details->>'reference' = ?
                UNION ALL SELECT 'farm_booking', id FROM farm_bookings WHERE payment_details->>'reference' = ?
                UNION ALL SELECT 'farm_subscription', id FROM farm_subscriptions WHERE payment_reference = ? AND payment_method = 'Paystack'
                LIMIT 1""", reference, reference, reference);
        return found == null ? null : new Target(found.text("type"), found.text("id"));
    }

    /** @param transaction as described by Paystack, with status "success" */
    @Transactional
    public Target settle(JsonNode transaction) {
        String reference = Json.textOr("", transaction, "reference");
        Target target = find(reference);
        if (target == null) {
            throw ApiException.notFound("Payment");
        }
        Map<String, Object> payment = Json.map("gateway", Orders.PAYSTACK, "reference", reference,
                "paystackTransactionId", Json.text(transaction, "id"), "channel", Json.textOr("card", transaction, "channel"),
                "currency", Json.text(transaction, "currency"), "paidAt", Json.textOr(Instant.now().toString(), transaction, "paid_at"),
                "gatewayResponse", Json.textOr("Approved", transaction, "gateway_response"), "verifiedViaPaystack", true);
        switch (target.type()) {
            case "order" -> {
                Row order = db.first("SELECT * FROM orders WHERE order_id = ? FOR UPDATE", target.id());
                if (!"paid".equals(order.text("payment_status"))) {
                    requireAmount(transaction, order.number("total"), target);
                    orders.markPaid(order, payment);
                }
            }
            case "farm_booking" -> {
                Row booking = db.first("SELECT * FROM farm_bookings WHERE id = ? FOR UPDATE", target.id());
                if (!"paid".equals(booking.text("payment_status"))) {
                    requireAmount(transaction, booking.number("total_amount"), target);
                    bookings.markPaid(booking, payment);
                }
            }
            default -> {
                Row request = db.first("SELECT * FROM farm_subscriptions WHERE id = ? FOR UPDATE", target.id());
                if ("pending".equals(request.text("status"))) {
                    requireAmount(transaction, request.number("amount"), target);
                    subscriptions.activate(request);
                }
            }
        }
        return target;
    }

    private static void requireAmount(JsonNode transaction, BigDecimal expected, Target target) {
        BigDecimal kobo = Json.number(transaction, "amount");
        boolean enough = kobo != null && kobo.compareTo(expected.movePointRight(2)) >= 0;
        if (!enough || !"NGN".equals(Json.text(transaction, "currency"))) {
            LOG.error("Paystack payment for {} does not match: got {} {}, expected NGN {}", target,
                    Json.text(transaction, "currency"), kobo, expected.movePointRight(2));
            throw ApiException.conflict("The paid amount does not match. Please contact FresVeg support.");
        }
    }
}
