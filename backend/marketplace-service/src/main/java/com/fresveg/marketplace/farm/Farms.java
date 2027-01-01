package com.fresveg.marketplace.farm;

import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/** Reads farms. A farm is public while its owner has an active subscription. */
@Component
public class Farms {
    static final String OWNER = "COALESCE(NULLIF(f.owner_id, ''), f.vendor_id)";
    /** Dates are compared as text because the JSON value could be anything; all are in the same UTC format. */
    private static final String IS_PUBLIC = """
            EXISTS (SELECT 1 FROM users u WHERE u.id = %s AND u.farm_subscription->>'status' = 'active'
                AND u.farm_subscription->>'endDate' > to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS'))"""
            .formatted(OWNER);
    private static final String SELECT = "SELECT f.*, " + OWNER + " AS owner, " + IS_PUBLIC + " AS is_public FROM farms f ";

    private final Db db;

    public Farms(Db db) {
        this.db = db;
    }

    List<Row> all() {
        return db.list(SELECT + "ORDER BY f.created_at DESC");
    }

    List<Row> allPublic() {
        return db.list(SELECT + "WHERE " + IS_PUBLIC + " ORDER BY f.created_at DESC");
    }

    List<Row> ofOwner(String ownerId) {
        return db.list(SELECT + "WHERE " + OWNER + " = ? ORDER BY f.created_at DESC", ownerId);
    }

    /** Null when there is no such farm. */
    public Row byId(String id) {
        return db.first(SELECT + "WHERE f.id = ?", id);
    }

    /** Null when there is no public farm with this name. */
    public Row publicByName(String name) {
        return db.first(SELECT + "WHERE LOWER(TRIM(COALESCE(NULLIF(f.farm_name, ''), f.name))) = LOWER(TRIM(?)) AND "
                + IS_PUBLIC + " ORDER BY f.created_at LIMIT 1", name);
    }

    public static String name(Row farm) {
        return farm.text("farm_name", farm.text("name", "Local Farm"));
    }

    static BigDecimal pricePerPerson(Row farm) {
        BigDecimal cost = farm.number("cost_per_person", BigDecimal.ZERO);
        return cost.signum() == 0 ? farm.number("price_per_person", BigDecimal.ZERO) : cost;
    }

    /** @param full with the owner's email address, for the owner and administrators */
    static Map<String, Object> json(Row farm, boolean full) {
        String name = name(farm);
        String owner = farm.text("owner", "");
        BigDecimal price = pricePerPerson(farm);
        return Json.map(
                "id", farm.text("id"), "farmId", farm.text("id"), "name", farm.text("name", name), "farmName", name,
                "location", farm.text("location", ""), "vendorId", owner, "ownerId", owner,
                "vendorName", farm.text("vendor_name", "Farm Host"),
                "vendorEmail", full ? farm.text("vendor_email", "") : "",
                "isPublished", farm.flag("is_public"), "vendorSubscriptionActive", farm.flag("is_public"),
                "image", farm.text("image", ""), "description", farm.text("description", ""),
                "activities", farm.array("activities"), "amenities", farm.array("amenities"), "crops", farm.array("crops"), "fruits", farm.array("fruits"),
                "livestock", farm.array("livestock"), "kidsActivities", farm.array("kids_activities"),
                "accommodations", farm.array("accommodations"), "farmProducts", farm.array("farm_products"),
                "stayList", farm.array("stay_list"), "cropPhotos", farm.array("crop_photos"),
                "livestockPhotos", farm.array("livestock_photos"), "kidsPhotos", farm.array("kids_photos"),
                "accommodationPhotos", farm.array("accommodation_photos"), "gallery", farm.array("gallery"),
                "socialLinks", farm.object("social_links"), "costPerPerson", price, "pricePerPerson", price,
                "costType", farm.text("cost_type", price.signum() == 0 ? "free" : "payable"),
                "accommodationPrice", farm.number("accommodation_price", BigDecimal.ZERO),
                "visitDays", farm.text("visit_days", "Weekends Only"),
                "visitTimings", farm.text("visit_timings", "Morning 9AM – 6PM"),
                "openingTime", farm.text("opening_time", "08:00"),
                "closingTime", farm.text("closing_time", "17:00"),
                "isOpen", !Boolean.FALSE.equals(farm.get("is_open")),
                "securityAvailable", farm.flag("security_available"),
                "securityTypes", farm.array("security_types"),
                "securityDetails", farm.text("security_details", ""),
                "acres", farm.text("acres", ""),
                "currentCrop", farm.text("current_crop", ""),
                "currentCropDate", farm.text("current_crop_date", ""),
                "providesEquipment", farm.flag("provides_equipment"),
                "equipment", farm.array("equipment"),
                "equipmentNotes", farm.text("equipment_notes", ""),
                "rating", farm.number("rating", new BigDecimal("4.8")),
                "createdAt", farm.time("created_at"), "updatedAt", farm.time("updated_at"));
    }
}
