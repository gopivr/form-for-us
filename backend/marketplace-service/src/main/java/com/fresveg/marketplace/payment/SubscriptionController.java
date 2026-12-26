package com.fresveg.marketplace.payment;

import com.fresveg.marketplace.account.Accounts;
import com.fresveg.marketplace.security.CurrentUser;
import com.fresveg.marketplace.security.Permission;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/subscriptions")
class SubscriptionController {
    private final Subscriptions subscriptions;
    private final Accounts accounts;
    private final CurrentUser currentUser;
    private final Db db;

    SubscriptionController(Subscriptions subscriptions, Accounts accounts, CurrentUser currentUser, Db db) {
        this.subscriptions = subscriptions;
        this.accounts = accounts;
        this.currentUser = currentUser;
        this.db = db;
    }

    @GetMapping("/plans")
    Map<String, Object> plans() {
        return Json.map("plans", SubscriptionPlans.ALL, "billingDetails", SubscriptionPlans.BILLING_DETAILS,
                "currency", "NGN", "symbol", "₦");
    }

    @GetMapping("/status/{vendor}")
    Map<String, Object> status(@PathVariable String vendor) {
        Row user = vendor(vendor);
        var subscription = Subscriptions.json(user.object("farm_subscription"));
        Row farms = db.first("""
                SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE cost_type = 'free' OR COALESCE(cost_per_person, 0) = 0) AS free
                FROM farms WHERE COALESCE(NULLIF(owner_id, ''), vendor_id) = ?""", user.text("id"));
        int total = farms.integer("total", 0);
        int free = farms.integer("free", 0);
        return Json.map("vendorId", user.text("id"), "vendorEmail", user.text("email"), "vendorName", user.text("display_name"),
                "hasActiveSubscription", subscription.get("isActive"), "subscription", subscription,
                "farmCounts", Json.map("total", total, "free", free, "paid", total - free));
    }

    /** Without Paystack payments that were started but never finished. */
    @GetMapping("/history/{vendor}")
    Map<String, Object> history(@PathVariable String vendor) {
        return Json.map("history", db.list("""
                SELECT * FROM farm_subscriptions WHERE vendor_id = ? AND NOT (status = 'pending' AND payment_method = 'Paystack')
                ORDER BY created_at DESC""", vendor(vendor).text("id")).stream().map(Subscriptions::json).toList());
    }

    /** Paid by bank transfer, so an administrator has to confirm it. */
    @PostMapping("/subscribe")
    Map<String, Object> subscribe(@RequestBody JsonNode body) {
        String reference = Json.text(body, "paymentReference");
        if (reference == null) {
            throw ApiException.badRequest("Please enter the reference of your bank transfer.");
        }
        User user = currentUser.get();
        user.requireSelf(Json.textOr(user.id(), body, "vendorId"));
        var plan = SubscriptionPlans.byId(Json.text(body, "planId"));
        Row request = subscriptions.request(user, plan, Subscriptions.BANK_TRANSFER, reference);
        return Json.map("success", true, "message", "Thank you! Your " + plan.name()
                + " starts as soon as we have found your bank transfer.", "subscription", Subscriptions.json(request));
    }

    @PostMapping("/cancel")
    Map<String, Object> cancel(@RequestBody JsonNode body) {
        User user = currentUser.get();
        String vendor = vendor(Json.textOr(user.id(), body, "vendorId")).text("id");
        return Json.map("success", true, "message", "Subscription cancelled. Farms are now hidden from public view.",
                "subscription", subscriptions.cancel(vendor));
    }

    @GetMapping("/admin/pending")
    List<Map<String, Object>> pending() {
        currentUser.get().require(Permission.ADMIN_PAYOUTS);
        return subscriptions.pendingBankTransfers().stream().map(Subscriptions::json).toList();
    }

    @PostMapping("/admin/{id}/approve")
    Map<String, Object> approve(@PathVariable String id) {
        currentUser.get().require(Permission.ADMIN_PAYOUTS);
        return Subscriptions.json(subscriptions.decide(id, true));
    }

    @PostMapping("/admin/{id}/reject")
    Map<String, Object> reject(@PathVariable String id) {
        currentUser.get().require(Permission.ADMIN_PAYOUTS);
        return Subscriptions.json(subscriptions.decide(id, false));
    }

    private Row vendor(String idOrEmail) {
        User user = currentUser.get();
        Row vendor = user.is(idOrEmail) ? accounts.byId(user.id()) : null;
        if (vendor == null) {
            user.require(Permission.ADMIN_PAYOUTS);
            vendor = accounts.byIdOrEmail(idOrEmail);
        }
        if (vendor == null) {
            throw ApiException.notFound("Vendor");
        }
        return vendor;
    }
}
