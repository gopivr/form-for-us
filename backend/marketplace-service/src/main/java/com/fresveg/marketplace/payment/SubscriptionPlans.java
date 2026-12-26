package com.fresveg.marketplace.payment;

import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Json;
import java.util.List;
import java.util.Map;

/** What a vendor pays to show their farms, and the account to pay to. */
final class SubscriptionPlans {
    /** @param originalPrice crossed out on the page */
    record Plan(String id, String name, int durationMonths, int days, int price, int originalPrice, String discount,
            Integer monthlyEquivalent, String billingCycle, String badge, boolean popular, boolean isBestValue,
            List<String> features) {}

    static final List<Plan> ALL = List.of(
            new Plan("monthly", "Monthly Starter", 1, 30, 499, 699, "28% OFF", null,
                    "Billed monthly", "Flexible", false, false, List.of(
                            "Display unlimited Paid & Free/Unpaid Farms",
                            "Full visibility on Agritourism & Farm Tours directory",
                            "Receive customer tour bookings & stay reservations",
                            "Direct customer inquiries & contact calls/WhatsApp",
                            "Verified Farm Host badge on farm profile",
                            "Standard search ranking")),
            new Plan("quarterly", "Quarterly Pro", 3, 90, 1299, 2097, "38% OFF", 433,
                    "Billed every 3 months", "Most Popular", true, false, List.of(
                            "Everything in Monthly Starter",
                            "Priority search placement in Agritourism directory",
                            "\"Featured Farm\" gold highlight badge",
                            "Promote seasonal harvest, picking & festival tours",
                            "Host multiple farm locations & activities",
                            "Zero platform booking commission")),
            new Plan("half_yearly", "Half-Yearly Master", 6, 180, 2299, 4194, "45% OFF", 383,
                    "Billed every 6 months", "Best Value", false, true, List.of(
                            "Everything in Quarterly Pro",
                            "Top Homepage & Marketplace spotlight banner",
                            "Verified Agritourism Partner seal",
                            "Maximum visibility across all search districts",
                            "Dedicated seasonal farm video promotions",
                            "Priority customer booking dispute resolution")));

    static final Map<String, Object> BILLING_DETAILS = Json.map(
            "companyName", "FresVeg Nigeria Limited",
            "gstin", "TIN-20489123-0001",
            "pan", "RC-1849201",
            "billingAddress", "Plot 12, Commercial Avenue, Victoria Island, Lagos, Nigeria 101241",
            "bankName", "Access Bank Plc",
            "accountName", "FresVeg Nigeria Limited",
            "accountNumber", "0128945678",
            "ifscCode", "044 (Access Bank)",
            "accountType", "Corporate Current Account",
            "branch", "Victoria Island Branch, Lagos",
            "upiId", "fresveg.billing@accessbank");

    private SubscriptionPlans() {
    }

    static Plan byId(String id) {
        return ALL.stream().filter(plan -> plan.id().equals(id)).findFirst()
                .orElseThrow(() -> ApiException.badRequest("Please choose one of the subscription plans."));
    }
}
