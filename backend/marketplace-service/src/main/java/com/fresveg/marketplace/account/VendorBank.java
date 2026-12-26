package com.fresveg.marketplace.account;

import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.util.Map;
import org.springframework.stereotype.Component;

/** The bank account that customers of a vendor transfer money to. */
@Component
public class VendorBank {
    /** FresVeg's own account, for products without a vendor and vendors who have not entered an account. */
    private static final Map<String, Object> DEFAULT = Json.map(
            "accountHolderName", "FresVeg Certified Vendor", "bankName", "Access Bank", "accountNumber", "0128945678",
            "ifscCode", "044 (Access Bank)", "accountType", "Current", "branchName", "Ikeja Branch, Lagos State",
            "upiId", "fresveg.vendor@accessbank", "isVerified", true, "acceptDirectPayments", true,
            "paymentInstructions", "Please add your Order ID in transfer remarks for instant automated verification.");

    private final Db db;

    VendorBank(Db db) {
        this.db = db;
    }

    public Object of(String vendorId) {
        Row vendor = vendorId == null ? null : db.first("SELECT bank_details FROM users WHERE id = ?", vendorId);
        if (vendor == null || Json.text(vendor.json("bank_details"), "accountNumber", "upiId") == null) {
            return DEFAULT;
        }
        return vendor.object("bank_details");
    }
}
