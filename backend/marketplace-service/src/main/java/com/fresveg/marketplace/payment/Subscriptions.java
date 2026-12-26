package com.fresveg.marketplace.payment;

import com.fresveg.marketplace.notification.Notifications;
import com.fresveg.marketplace.payment.SubscriptionPlans.Plan;
import com.fresveg.marketplace.security.Permission;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Ids;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.node.ObjectNode;

/**
 * Subscriptions of vendors, which make their farms public. A subscription starts as pending
 * and becomes active when Paystack or, for a bank transfer, an administrator confirms the payment.
 */
@Component
public class Subscriptions {
    static final String BANK_TRANSFER = "Direct Bank Transfer";

    private final Db db;
    private final Notifications notifications;

    Subscriptions(Db db, Notifications notifications) {
        this.db = db;
        this.notifications = notifications;
    }

    @Transactional
    public Row request(User vendor, Plan plan, String paymentMethod, String reference) {
        vendor.require(Permission.MANAGE_FARMS);
        // The lock keeps a double click from creating two requests.
        db.first("SELECT id FROM users WHERE id = ? FOR UPDATE", vendor.id());
        if (db.first("SELECT id FROM farm_subscriptions WHERE payment_reference = ? AND status <> 'rejected'", reference) != null) {
            throw ApiException.conflict("This payment reference has already been used.");
        }
        Instant now = Instant.now();
        return db.first("""
                INSERT INTO farm_subscriptions (id, vendor_id, vendor_email, vendor_name, plan_id, plan_name,
                    duration_months, days, amount, start_date, end_date, status, payment_method, payment_reference)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?) RETURNING *""",
                Ids.next("sub"), vendor.id(), vendor.email(), vendor.name(), plan.id(), plan.name(), plan.durationMonths(),
                plan.days(), plan.price(), now, now.plus(Duration.ofDays(plan.days())), paymentMethod, reference);
    }

    /** Adds the paid days to those that are left. The caller holds a lock on the pending request. */
    void activate(Row request) {
        String vendorId = request.text("vendor_id");
        Row vendor = db.first("SELECT farm_subscription FROM users WHERE id = ? FOR UPDATE", vendorId);
        if (vendor == null) {
            throw ApiException.notFound("Vendor");
        }
        Instant now = Instant.now();
        ObjectNode current = vendor.object("farm_subscription");
        Instant from = isActive(current) ? end(current) : now;
        Instant end = from.plus(Duration.ofDays(request.integer("days", 0)));
        db.update("UPDATE farm_subscriptions SET status = 'active', start_date = ?, end_date = ?, updated_at = now() WHERE id = ?",
                now, end, request.text("id"));
        db.update("UPDATE users SET farm_subscription = ?::jsonb WHERE id = ?", Json.map(
                "subscriptionId", request.text("id"), "status", "active", "planId", request.text("plan_id"),
                "planName", request.text("plan_name"), "durationMonths", request.integer("duration_months", 1),
                "days", request.integer("days", 0), "amount", request.number("amount"), "startDate", now, "endDate", end,
                "paymentMethod", request.text("payment_method"), "paymentReference", request.text("payment_reference"),
                "updatedAt", now), vendorId);
        db.update("UPDATE farms SET is_published = true WHERE COALESCE(NULLIF(owner_id, ''), vendor_id) = ?", vendorId);
        notifications.send(vendorId, "info", "🌾 Farm Display Subscription Activated!",
                "Your %s is now active until %s. All your farms are now live to customers!".formatted(
                        request.text("plan_name"), LocalDate.ofInstant(end, ZoneOffset.UTC)), "/profile?tab=farms");
    }

    List<Row> pendingBankTransfers() {
        return db.list("SELECT * FROM farm_subscriptions WHERE status = 'pending' AND payment_method = ? ORDER BY created_at", BANK_TRANSFER);
    }

    @Transactional
    public Row decide(String id, boolean paid) {
        Row request = db.first("SELECT * FROM farm_subscriptions WHERE id = ? FOR UPDATE", id);
        if (request == null) {
            throw ApiException.notFound("Subscription");
        }
        if (!"pending".equals(request.text("status")) || !BANK_TRANSFER.equals(request.text("payment_method"))) {
            throw ApiException.conflict("This subscription is not waiting for a decision.");
        }
        if (paid) {
            activate(request);
        } else {
            db.update("UPDATE farm_subscriptions SET status = 'rejected', updated_at = now() WHERE id = ?", id);
            notifications.send(request.text("vendor_id"), "info", "Farm subscription payment not found",
                    "We could not find your bank transfer with reference %s for the %s. Please check it and subscribe again."
                            .formatted(request.text("payment_reference"), request.text("plan_name")), "/profile?tab=farms");
        }
        return db.first("SELECT * FROM farm_subscriptions WHERE id = ?", id);
    }

    @Transactional
    public Map<String, Object> cancel(String vendorId) {
        ObjectNode subscription = db.first("SELECT farm_subscription FROM users WHERE id = ? FOR UPDATE", vendorId).object("farm_subscription");
        subscription.put("status", "cancelled").put("cancelledAt", Instant.now().toString());
        db.update("UPDATE users SET farm_subscription = ?::jsonb WHERE id = ?", subscription, vendorId);
        db.update("UPDATE farm_subscriptions SET status = 'cancelled', updated_at = now() WHERE vendor_id = ? AND status = 'active'", vendorId);
        db.update("UPDATE farms SET is_published = false WHERE COALESCE(NULLIF(owner_id, ''), vendor_id) = ?", vendorId);
        return json(subscription);
    }

    /** With the remaining days. An active subscription that has ended is shown as expired. */
    static Map<String, Object> json(ObjectNode subscription) {
        Map<String, Object> json = Json.map();
        subscription.properties().forEach(field -> json.put(field.getKey(), field.getValue()));
        boolean active = isActive(subscription);
        if (!active && "active".equals(Json.text(subscription, "status"))) {
            json.put("status", "expired");
        }
        json.put("daysRemaining", active ? Duration.between(Instant.now(), end(subscription)).toDays() + 1 : 0);
        json.put("isActive", active);
        return json;
    }

    static Map<String, Object> json(Row request) {
        String status = request.text("status");
        boolean ended = "active".equals(status) && request.time("end_date").isBefore(Instant.now());
        return Json.map("id", request.text("id"), "vendorId", request.text("vendor_id"),
                "vendorName", request.text("vendor_name"), "vendorEmail", request.text("vendor_email"),
                "planId", request.text("plan_id"), "planName", request.text("plan_name"),
                "durationMonths", request.integer("duration_months", 1), "days", request.integer("days", 0),
                "amount", request.number("amount"), "startDate", request.time("start_date"), "endDate", request.time("end_date"),
                "status", ended ? "expired" : status, "paymentMethod", request.text("payment_method"),
                "paymentReference", request.text("payment_reference"), "createdAt", request.time("created_at"));
    }

    private static boolean isActive(ObjectNode subscription) {
        return "active".equals(Json.text(subscription, "status")) && end(subscription).isAfter(Instant.now());
    }

    private static Instant end(ObjectNode subscription) {
        try {
            return Instant.parse(Json.textOr("", subscription, "endDate"));
        } catch (DateTimeParseException e) {
            return Instant.EPOCH;
        }
    }
}
