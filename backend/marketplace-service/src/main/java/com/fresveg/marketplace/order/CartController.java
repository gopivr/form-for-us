package com.fresveg.marketplace.order;

import com.fresveg.marketplace.security.CurrentUser;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

/** One cart per person. */
@RestController
@RequestMapping("/api/carts/{userId}")
class CartController {
    private final Db db;
    private final CurrentUser currentUser;
    private final Pricing pricing;

    CartController(Db db, CurrentUser currentUser, Pricing pricing) {
        this.db = db;
        this.currentUser = currentUser;
        this.pricing = pricing;
    }

    /** With current prices; products that are no longer for sale are left out. */
    @GetMapping
    Map<String, Object> get(@PathVariable String userId) {
        Row cart = db.first("SELECT * FROM carts WHERE user_id = ?", currentUser.get().requireSelf(userId));
        if (cart == null) {
            return Json.map("items", new Object[0], "address", "", "deliveryCoords", null);
        }
        var items = cart.array("items").valueStream().map(pricing::find)
                .filter(line -> line != null && line.quantity() > 0).map(Pricing.Line::json).toList();
        return Json.map("items", items, "address", cart.text("address", ""), "deliveryCoords", cart.json("delivery_coords"));
    }

    @PostMapping
    Map<String, Object> save(@PathVariable String userId, @RequestBody JsonNode body) {
        String id = currentUser.get().requireSelf(userId);
        JsonNode items = Json.array(body.get("items"));
        if (items.size() > 200) {
            throw ApiException.badRequest("Your cart has too many items.");
        }
        String address = Json.textOr("", body, "address");
        JsonNode coordinates = body.path("deliveryCoords").isObject() ? body.get("deliveryCoords") : null;
        db.update("""
                INSERT INTO carts (user_id, items, address, delivery_coords, updated_at)
                VALUES (?, ?::jsonb, ?, ?::jsonb, now())
                ON CONFLICT (user_id) DO UPDATE SET items = EXCLUDED.items, address = EXCLUDED.address,
                    delivery_coords = COALESCE(EXCLUDED.delivery_coords, carts.delivery_coords), updated_at = now()""",
                id, items, address, coordinates);
        return Json.map("success", true, "items", items, "address", address, "deliveryCoords", coordinates);
    }
}
