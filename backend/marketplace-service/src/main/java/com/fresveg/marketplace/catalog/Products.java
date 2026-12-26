package com.fresveg.marketplace.catalog;

import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;

/** Reads products together with where they are sold. */
@Component
public class Products {
    /** Shown on the product page and stored together in the details column. */
    static final List<String> DETAILS = List.of("origin", "preference", "shelfLife", "netWeight", "harvestDate",
            "certNo", "storageInfo", "returnPolicy", "offers", "features");

    private static final String SELECT = """
            SELECT p.*, shop.location AS found_location, shop.lat AS found_lat, shop.lng AS found_lng, u.phone AS found_phone
            FROM products p
            LEFT JOIN LATERAL (
                SELECT s.location, s.lat, s.lng, s.vendor_id FROM shops s
                WHERE LOWER(s.shop_name) = LOWER(p.vendor)
                ORDER BY (s.vendor_id = p.vendor_id) DESC NULLS LAST, (s.lat IS NOT NULL AND s.lng IS NOT NULL) DESC
                LIMIT 1) shop ON true
            LEFT JOIN users u ON u.id = COALESCE(p.vendor_id, shop.vendor_id)
            """;

    private final Db db;

    public Products(Db db) {
        this.db = db;
    }

    public List<Row> all() {
        return db.list(SELECT + "ORDER BY p.created_at DESC, p.id");
    }

    /** Null when there is no such product. */
    public Row byId(String id) {
        return db.first(SELECT + "WHERE p.id = ?", id);
    }

    public static Map<String, Object> json(Row product) {
        BigDecimal price = product.number("price");
        Map<String, Object> json = summary(product);
        json.put("mrp", product.number("mrp", price.multiply(new BigDecimal("1.25")).setScale(2, RoundingMode.HALF_UP)));
        json.put("initialStock", product.integer("initial_stock", 100));
        json.put("vendorEmail", product.text("vendor_email", ""));
        json.put("description", product.text("description", ""));
        JsonNode details = product.object("details");
        for (String detail : DETAILS) {
            if (details.hasNonNull(detail)) {
                json.put(detail, details.get(detail));
            }
        }
        json.put("createdAt", product.time("created_at"));
        return json;
    }

    /** The part that is copied into carts and orders. */
    public static Map<String, Object> summary(Row product) {
        return Json.map(
                "id", product.text("id"), "name", product.text("name"), "price", product.number("price"),
                "unit", product.text("unit"), "stockQuantity", product.integer("stock_quantity", 100),
                "category", product.text("category"), "subCategory", product.text("sub_category"),
                "image", product.text("image"), "vendor", product.text("vendor"), "shop", product.text("vendor"),
                "vendorId", product.text("vendor_id"),
                "vendorPhone", product.text("vendor_phone", product.text("found_phone", "")),
                "shopLocation", product.text("shop_location", product.text("found_location", "")),
                "shopLat", product.get("found_lat"), "shopLng", product.get("found_lng"),
                "rating", product.number("rating", new BigDecimal("5.0")),
                "isDeliverable", !Boolean.FALSE.equals(product.get("is_deliverable")),
                "fulfillmentType", product.text("fulfillment_type"));
    }
}
