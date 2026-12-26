package com.fresveg.marketplace.order;

import com.fresveg.marketplace.support.Json;
import java.math.BigDecimal;
import tools.jackson.databind.JsonNode;

/** A point on the map, and how the delivery fee follows from two of them. */
record Coordinates(double lat, double lng) {

    /** Null unless the JSON has a real position. */
    static Coordinates of(JsonNode json) {
        BigDecimal lat = Json.number(json, "lat", "latitude");
        BigDecimal lng = Json.number(json, "lng", "lon", "longitude");
        return lat == null || lng == null ? null : of(lat.doubleValue(), lng.doubleValue());
    }

    static Coordinates of(Double lat, Double lng) {
        boolean valid = lat != null && lng != null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
                && !(lat == 0 && lng == 0);
        return valid ? new Coordinates(lat, lng) : null;
    }

    double kilometresTo(Coordinates other) {
        double dLat = Math.toRadians(other.lat - lat);
        double dLng = Math.toRadians(other.lng - lng);
        double a = Math.pow(Math.sin(dLat / 2), 2)
                + Math.cos(Math.toRadians(lat)) * Math.cos(Math.toRadians(other.lat)) * Math.pow(Math.sin(dLng / 2), 2);
        return 2 * 6371 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    /** ₦500 plus ₦150 per kilometre of road, or 8% of the order when a position is unknown. Rounded to ₦10. */
    static BigDecimal riderEarning(BigDecimal orderTotal, Coordinates shop, Coordinates customer) {
        double fee = shop != null && customer != null
                ? 500 + Math.max(0.5, shop.kilometresTo(customer) * 1.25) * 150
                : Math.max(500, orderTotal.doubleValue() * 0.08);
        return BigDecimal.valueOf(Math.round(fee / 10) * 10);
    }
}
