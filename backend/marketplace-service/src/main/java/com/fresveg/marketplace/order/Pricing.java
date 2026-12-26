package com.fresveg.marketplace.order;

import com.fresveg.marketplace.catalog.Products;
import com.fresveg.marketplace.farm.Farms;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;

/**
 * Looks up what a cart really contains and costs. The browser only decides
 * which products and how many; name, price and vendor come from the database.
 */
@Component
public class Pricing {
    private static final int MAX_LINES = 100;
    private static final int MAX_QUANTITY = 10_000;
    private static final String DEFAULT_IMAGE = "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80";

    /** @param productId null for products that are only listed on a farm's page, which have no stock */
    public record Line(String productId, String vendorId, int quantity, BigDecimal price, Map<String, Object> json) {}

    private final Products products;
    private final Farms farms;

    Pricing(Products products, Farms farms) {
        this.products = products;
        this.farms = farms;
    }

    /** Fails with an explanation when something cannot be ordered. */
    public List<Line> price(JsonNode items, User customer) {
        if (items == null || !items.isArray() || items.isEmpty() || items.size() > MAX_LINES) {
            throw ApiException.badRequest("Your cart is empty or has too many items.");
        }
        var lines = new ArrayList<Line>();
        for (JsonNode item : items) {
            String name = Json.textOr("A product", item, "name");
            Line line = find(item);
            if (line == null) {
                throw ApiException.conflict(name + " is no longer available. Please remove it from your cart.");
            }
            if (Boolean.FALSE.equals(line.json().get("isDeliverable"))
                    || "non_deliverable".equals(line.json().get("fulfillmentType"))) {
                throw ApiException.conflict(name + " can only be bought at the farm. Please remove it from your cart.");
            }
            if (customer.id().equals(line.vendorId())) {
                throw ApiException.badRequest("You cannot order your own products.");
            }
            if (line.quantity() < 1 || line.quantity() > MAX_QUANTITY) {
                throw ApiException.badRequest("Please enter a valid quantity for " + name + ".");
            }
            lines.add(line);
        }
        return lines;
    }

    public static BigDecimal total(List<Line> lines) {
        return lines.stream().map(line -> line.price().multiply(BigDecimal.valueOf(line.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    /** Current data for an item from a cart, or null when it is no longer for sale. */
    Line find(JsonNode item) {
        String id = Json.textOr("", item, "id", "productId");
        Integer requested = Json.integer(item, "quantity");
        int quantity = requested == null ? 1 : requested;
        Row product = products.byId(id);
        if (product != null) {
            Map<String, Object> json = Products.summary(product);
            json.put("quantity", quantity);
            return new Line(id, product.text("vendor_id"), quantity, product.number("price"), json);
        }
        Row farm = Json.has(item, "farmId") ? farms.byId(Json.textOr("", item, "farmId"))
                : farms.publicByName(Json.textOr("", item, "vendor"));
        return farm == null || !farm.flag("is_public") ? null : fromFarm(farm, id, item, quantity);
    }

    /** Products on a farm's page may be a plain name, and older ones have no id. */
    private static Line fromFarm(Row farm, String id, JsonNode item, int quantity) {
        String name = Json.textOr("", item, "name");
        JsonNode match = null;
        for (JsonNode candidate : farm.array("farm_products")) {
            if (candidate.isString() ? candidate.asString().strip().equalsIgnoreCase(name)
                    : id.equals(Json.text(candidate, "id"))
                            || !candidate.has("id") && name.equalsIgnoreCase(Json.text(candidate, "name"))) {
                match = candidate;
                break;
            }
        }
        if (match == null) {
            return null;
        }
        // The same defaults as on the Marketplace page.
        BigDecimal price = match.isString() ? BigDecimal.valueOf(60) : Json.number(match, "price");
        if (price == null || price.signum() <= 0) {
            price = BigDecimal.valueOf(50);
        }
        String owner = farm.text("owner");
        Boolean deliverable = Json.bool(match, "isDeliverable");
        return new Line(null, owner, quantity, price, Json.map(
                "id", id, "farmId", farm.text("id"), "name", match.isString() ? name : Json.textOr(name, match, "name"),
                "price", price, "unit", Json.textOr("kg", match, "unit"),
                "category", Json.textOr("Direct Harvest", match, "category"),
                "image", Json.textOr(farm.text("image", DEFAULT_IMAGE), match, "image"),
                "vendor", Farms.name(farm), "shop", Farms.name(farm), "vendorId", owner,
                "shopLocation", farm.text("location", ""), "rating", BigDecimal.valueOf(5),
                "isDeliverable", !Boolean.FALSE.equals(deliverable),
                "fulfillmentType", Json.textOr("deliverable", match, "fulfillmentType"), "quantity", quantity));
    }
}
