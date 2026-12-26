package com.fresveg.marketplace.payment;

import com.fresveg.marketplace.notification.Notifications;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Ids;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;

/** Records what the platform owes to vendors after deducting its commission. */
@Component
public class Payouts {
    private static final BigDecimal DEFAULT_RATE = BigDecimal.TEN;

    private final Db db;
    private final Notifications notifications;

    Payouts(Db db, Notifications notifications) {
        this.db = db;
        this.notifications = notifications;
    }

    /** In percent. */
    public BigDecimal commissionRate() {
        Row row = db.first("SELECT value FROM platform_settings WHERE key = 'commission'");
        BigDecimal rate = row == null ? null : Json.number(row.json("value"), "defaultRate");
        return rate == null ? DEFAULT_RATE : rate;
    }

    /** Called once per order, when it is paid. Products without a vendor belong to the platform. */
    public void record(String orderId) {
        Row order = db.first("SELECT items, payment_method FROM orders WHERE order_id = ?", orderId);
        var salesByVendor = new LinkedHashMap<String, BigDecimal>();
        for (JsonNode item : order.array("items")) {
            String vendor = Json.text(item, "vendorId");
            BigDecimal price = Json.number(item, "price");
            Integer quantity = Json.integer(item, "quantity");
            if (vendor != null && price != null && quantity != null) {
                salesByVendor.merge(vendor, price.multiply(BigDecimal.valueOf(quantity)), BigDecimal::add);
            }
        }
        BigDecimal rate = commissionRate();
        BigDecimal totalCommission = BigDecimal.ZERO;
        BigDecimal totalPayout = BigDecimal.ZERO;
        for (var entry : salesByVendor.entrySet()) {
            Row vendor = db.first("SELECT display_name, email, bank_details FROM users WHERE id = ?", entry.getKey());
            if (vendor == null || db.first("SELECT id FROM vendor_payouts WHERE order_id = ? AND vendor_id = ?", orderId, entry.getKey()) != null) {
                continue;
            }
            BigDecimal sales = entry.getValue().setScale(2, RoundingMode.HALF_UP);
            BigDecimal commission = sales.multiply(rate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            BigDecimal payout = sales.subtract(commission);
            totalCommission = totalCommission.add(commission);
            totalPayout = totalPayout.add(payout);
            db.update("""
                    INSERT INTO vendor_payouts (id, order_id, vendor_id, vendor_name, vendor_email, order_amount,
                        commission_rate, commission_amount, payout_amount, payment_method, bank_details, payout_status)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?::jsonb, 'pending')""",
                    Ids.next("pay"), orderId, entry.getKey(), vendor.text("display_name"), vendor.text("email"), sales,
                    rate, commission, payout, order.text("payment_method"), vendor.object("bank_details"));
            notifications.send(entry.getKey(), "payout", "💰 New Payout Recorded (Order Confirmed)",
                    "Order #%s: ₦%s is credited to your pending payout balance after ₦%s (%s%%) FresVeg platform fee."
                            .formatted(orderId, payout, commission, rate.stripTrailingZeros().toPlainString()), "/profile?tab=earnings");
        }
        if (totalPayout.signum() > 0) {
            db.update("""
                    UPDATE orders SET platform_commission = ?, vendor_payout_amount = ?, payout_status = 'pending'
                    WHERE order_id = ?""", totalCommission, totalPayout, orderId);
        }
    }

    static Map<String, Object> json(Row payout) {
        return Json.map("id", payout.text("id"), "orderId", payout.text("order_id"), "vendorId", payout.text("vendor_id"),
                "vendorName", payout.text("vendor_name"), "vendorEmail", payout.text("vendor_email"),
                "orderAmount", payout.number("order_amount"), "commissionRate", payout.number("commission_rate"),
                "commissionAmount", payout.number("commission_amount"), "payoutAmount", payout.number("payout_amount"),
                "paymentMethod", payout.text("payment_method"), "bankDetails", payout.object("bank_details"),
                "status", payout.text("payout_status"), "reference", payout.text("payout_reference"),
                "disbursedAt", payout.time("disbursed_at"), "createdAt", payout.time("created_at"));
    }
}
