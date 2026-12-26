package com.fresveg.marketplace.payment;

import com.fresveg.marketplace.notification.Notifications;
import com.fresveg.marketplace.security.CurrentUser;
import com.fresveg.marketplace.security.Permission;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Ids;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

/** Vendors see their own payouts; administrators see all, mark them as transferred and set the commission. */
@RestController
@RequestMapping("/api/payouts")
public class PayoutController {
    private static final String TOTALS = """
            SELECT COUNT(*) AS count, COALESCE(SUM(order_amount), 0) AS sales, COALESCE(SUM(commission_amount), 0) AS commission,
                COALESCE(SUM(payout_amount), 0) AS payout,
                COALESCE(SUM(payout_amount) FILTER (WHERE payout_status IN ('completed', 'paid')), 0) AS disbursed,
                COALESCE(SUM(payout_amount) FILTER (WHERE payout_status NOT IN ('completed', 'paid')), 0) AS pending
            FROM vendor_payouts
            """;

    private final Payouts payouts;
    private final Notifications notifications;
    private final CurrentUser currentUser;
    private final Db db;

    PayoutController(Payouts payouts, Notifications notifications, CurrentUser currentUser, Db db) {
        this.payouts = payouts;
        this.notifications = notifications;
        this.currentUser = currentUser;
        this.db = db;
    }

    @GetMapping("/vendor/{vendorId}")
    Map<String, Object> ofVendor(@PathVariable String vendorId) {
        User user = currentUser.get();
        String id = user.can(Permission.ADMIN_PAYOUTS) ? vendorId : user.require(Permission.VIEW_PAYOUTS).requireSelf(vendorId);
        Row totals = db.first(TOTALS + "WHERE vendor_id = ?", id);
        Row vendor = db.first("SELECT bank_details FROM users WHERE id = ?", id);
        return Json.map("success", true, "vendorId", id, "commissionRate", payouts.commissionRate(),
                "summary", Json.map("totalGross", totals.number("sales"), "totalCommission", totals.number("commission"),
                        "totalPayout", totals.number("payout"), "disbursedAmount", totals.number("disbursed"),
                        "pendingAmount", totals.number("pending"), "orderCount", totals.number("count")),
                "bankDetails", vendor == null ? Map.of() : vendor.object("bank_details"),
                "payouts", db.list("SELECT * FROM vendor_payouts WHERE vendor_id = ? ORDER BY created_at DESC", id)
                        .stream().map(Payouts::json).toList());
    }

    @GetMapping("/admin/summary")
    Map<String, Object> summary() {
        currentUser.get().require(Permission.ADMIN_PAYOUTS);
        Row totals = db.first(TOTALS);
        return Json.map("success", true, "commissionRate", payouts.commissionRate(),
                "totalVolumeProcessed", totals.number("sales"), "totalPlatformCommission", totals.number("commission"),
                "totalVendorShare", totals.number("payout"), "totalDisbursed", totals.number("disbursed"),
                "totalPendingDisbursal", totals.number("pending"), "payoutCount", totals.number("count"));
    }

    @GetMapping("/admin/all")
    List<Map<String, Object>> all(@RequestParam(required = false) String status) {
        currentUser.get().require(Permission.ADMIN_PAYOUTS);
        return db.list("SELECT * FROM vendor_payouts WHERE COALESCE(NULLIF(?, ''), payout_status) = payout_status ORDER BY created_at DESC", status)
                .stream().map(Payouts::json).toList();
    }

    /** Only records the transfer; the money itself is sent from the bank. */
    @PostMapping("/{id}/disburse")
    @Transactional
    public Map<String, Object> disburse(@PathVariable String id, @RequestBody(required = false) JsonNode body) {
        currentUser.get().require(Permission.ADMIN_PAYOUTS);
        Row payout = db.first("SELECT * FROM vendor_payouts WHERE id = ? FOR UPDATE", id);
        if (payout == null) {
            throw ApiException.notFound("Payout");
        }
        if (!"pending".equals(payout.text("payout_status"))) {
            throw ApiException.conflict("This payout is already marked as transferred.");
        }
        String reference = Json.textOr("FV_DISB_" + System.currentTimeMillis() + "_" + Ids.hex(), body, "utrNumber");
        Row updated = db.first("""
                UPDATE vendor_payouts SET payout_status = 'completed', payout_reference = ?, disbursed_at = now()
                WHERE id = ? RETURNING *""", reference, id);
        String amount = "₦" + updated.number("payout_amount");
        notifications.send(updated.text("vendor_id"), "payout", "🏦 Bank Payout Disbursed Successfully!",
                "%s has been transferred to your registered bank account for Order #%s. Reference: %s."
                        .formatted(amount, updated.text("order_id"), reference), "/profile?tab=earnings");
        return Json.map("success", true, "message", amount + " disbursed to vendor bank account.", "payout", Payouts.json(updated));
    }

    @GetMapping("/settings")
    Map<String, Object> settings() {
        currentUser.get();
        return Json.map("success", true, "defaultRate", payouts.commissionRate(), "model", "percentage", "description",
                "Platform service & payment processing commission deducted from vendor gross sales.");
    }

    /** Applies to orders that are paid from now on. */
    @PutMapping("/settings")
    Map<String, Object> changeSettings(@RequestBody JsonNode body) {
        currentUser.get().require(Permission.ADMIN_PAYOUTS);
        BigDecimal rate = Json.number(body, "defaultRate");
        if (rate == null || rate.signum() < 0 || rate.compareTo(BigDecimal.valueOf(100)) > 0) {
            throw ApiException.badRequest("The commission must be between 0 and 100.");
        }
        db.update("""
                INSERT INTO platform_settings (key, value, updated_at) VALUES ('commission', ?::jsonb, now())
                ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()""",
                Json.map("defaultRate", rate, "model", "percentage", "updatedAt", Instant.now()));
        return Json.map("success", true, "message", "Platform commission rate updated to " + rate + "%", "defaultRate", rate);
    }
}
