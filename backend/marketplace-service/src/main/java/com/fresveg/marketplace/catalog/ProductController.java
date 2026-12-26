package com.fresveg.marketplace.catalog;

import com.fresveg.marketplace.security.CurrentUser;
import com.fresveg.marketplace.security.Permission;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Ids;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;

/** Products and categories. Vendors manage their own products, administrators all of them. */
@RestController
@RequestMapping("/api/products")
public class ProductController {
    private static final String DEFAULT_IMAGE = "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&q=80";
    private static final String DEFAULT_CATEGORY_IMAGE = "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=200&q=80";
    private static final BigDecimal MAX_PRICE = new BigDecimal("10000000");

    private final Products products;
    private final CurrentUser currentUser;
    private final Db db;

    ProductController(Products products, CurrentUser currentUser, Db db) {
        this.products = products;
        this.currentUser = currentUser;
        this.db = db;
    }

    @GetMapping
    List<Map<String, Object>> list() {
        return products.all().stream().map(Products::json).toList();
    }

    @GetMapping("/{id}")
    Map<String, Object> get(@PathVariable String id) {
        Row product = products.byId(id);
        if (product == null) {
            throw ApiException.notFound("Product");
        }
        return Products.json(product);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, Object> add(@RequestBody JsonNode body) {
        User user = currentUser.get().require(Permission.MANAGE_PRODUCTS);
        if (Json.text(body, "name") == null || Json.number(body, "price") == null) {
            throw ApiException.badRequest("Name and price are required.");
        }
        String id = Ids.next("prod");
        // An administrator's products belong to the platform.
        db.update("""
                INSERT INTO products (id, name, price, unit, category, sub_category, image, vendor, vendor_id, vendor_email, rating)
                VALUES (?, '', 0, 'kg', 'General', '', ?, 'Local Vendor', ?, ?, 5.0)""",
                id, DEFAULT_IMAGE, user.isAdmin() ? null : user.id(), user.isAdmin() ? null : user.email());
        return save(id, body, user);
    }

    /** Changes only what is in the request. */
    @PutMapping("/{id}")
    Map<String, Object> update(@PathVariable String id, @RequestBody JsonNode body) {
        return save(id, body, requireOwner(id));
    }

    @PatchMapping("/{id}/stock")
    @Transactional
    public Map<String, Object> changeStock(@PathVariable String id, @RequestBody JsonNode body) {
        requireOwner(id);
        Row current = db.first("SELECT stock_quantity, initial_stock FROM products WHERE id = ? FOR UPDATE", id);
        Integer stock = Json.integer(body, "stockQuantity");
        if (stock == null) {
            long delta = Json.number(body, "delta") == null ? 0 : Json.integer(body, "delta");
            stock = (int) Math.min(Integer.MAX_VALUE, current.integer("stock_quantity", 100) + delta);
        }
        stock = Math.max(0, stock);
        Integer initial = Json.integer(body, "initialStock");
        initial = Math.max(stock, initial == null ? current.integer("initial_stock", 100) : initial);
        db.update("UPDATE products SET stock_quantity = ?, initial_stock = ? WHERE id = ?", stock, initial, id);
        return Json.map("id", id, "stockQuantity", stock, "initialStock", initial);
    }

    @DeleteMapping("/{id}")
    Map<String, Object> delete(@PathVariable String id) {
        requireOwner(id);
        db.update("DELETE FROM products WHERE id = ?", id);
        return Json.map("success", true);
    }

    private Map<String, Object> save(String id, JsonNode body, User user) {
        BigDecimal price = Json.number(body, "price");
        BigDecimal mrp = Json.number(body, "mrp");
        if (price != null && (price.signum() <= 0 || price.compareTo(MAX_PRICE) > 0)) {
            throw ApiException.badRequest("Please enter a valid price.");
        }
        Integer stock = Json.integer(body, "stockQuantity");
        Integer initial = Json.integer(body, "initialStock");
        ObjectNode details = products.byId(id).object("details");
        for (String detail : Products.DETAILS) {
            if (body.has(detail)) {
                details.set(detail, body.get(detail));
            }
        }
        db.update("""
                UPDATE products SET name = COALESCE(?, name), price = COALESCE(?, price), mrp = COALESCE(?, mrp),
                    unit = COALESCE(?, unit), category = COALESCE(?, category), sub_category = COALESCE(?, sub_category),
                    image = COALESCE(?, image), vendor = COALESCE(?, vendor), vendor_phone = COALESCE(?, vendor_phone),
                    shop_location = COALESCE(?, shop_location), rating = COALESCE(?, rating),
                    is_deliverable = COALESCE(?, is_deliverable), fulfillment_type = COALESCE(?, fulfillment_type),
                    description = COALESCE(?, description), details = ?::jsonb,
                    stock_quantity = GREATEST(0, COALESCE(?, stock_quantity)),
                    initial_stock = GREATEST(0, COALESCE(?, initial_stock), COALESCE(?, stock_quantity))
                WHERE id = ?""",
                Json.text(body, "name"), price, mrp, Json.text(body, "unit"), Json.text(body, "category"),
                Json.text(body, "subCategory"), Json.text(body, "image"), Json.text(body, "vendor", "shop"),
                Json.text(body, "vendorPhone"), Json.text(body, "shopLocation"),
                user.isAdmin() ? Json.number(body, "rating") : null, // vendors cannot rate themselves
                Json.bool(body, "isDeliverable"), Json.text(body, "fulfillmentType"),
                body.hasNonNull("description") ? body.get("description").asString() : null, details,
                stock, initial, stock, id);
        return Products.json(products.byId(id));
    }

    private User requireOwner(String id) {
        User user = currentUser.get().require(Permission.MANAGE_PRODUCTS);
        Row product = db.first("SELECT vendor_id FROM products WHERE id = ?", id);
        if (product == null) {
            throw ApiException.notFound("Product");
        }
        if (!user.isAdmin() && !user.id().equals(product.text("vendor_id"))) {
            throw ApiException.forbidden();
        }
        return user;
    }

    @GetMapping("/categories")
    List<Map<String, Object>> categories() {
        return db.list("SELECT id, name, image FROM categories ORDER BY id").stream().map(Row::columns).toList();
    }

    @PostMapping("/categories")
    Map<String, Object> addCategory(@RequestBody JsonNode body) {
        currentUser.get().require(Permission.ADMIN_CATEGORIES);
        String name = Json.text(body, "name");
        if (name == null) {
            throw ApiException.badRequest("A category name is required.");
        }
        requireUnused(name);
        return db.first("INSERT INTO categories (name, image) VALUES (?, ?) RETURNING id, name, image",
                name, Json.textOr(DEFAULT_CATEGORY_IMAGE, body, "image")).columns();
    }

    @PutMapping("/categories/{oldName}")
    @Transactional
    public Map<String, Object> updateCategory(@PathVariable String oldName, @RequestBody JsonNode body) {
        currentUser.get().require(Permission.ADMIN_CATEGORIES);
        String name = Json.textOr(oldName, body, "name");
        if (!name.equalsIgnoreCase(oldName)) {
            requireUnused(name);
        }
        int changed = db.update("UPDATE categories SET name = ?, image = COALESCE(?, image) WHERE LOWER(name) = LOWER(?)",
                name, Json.text(body, "image"), oldName);
        if (changed == 0) {
            throw ApiException.notFound("Category");
        }
        db.update("UPDATE products SET category = ? WHERE LOWER(category) = LOWER(?)", name, oldName);
        return Json.map("success", true);
    }

    @DeleteMapping("/categories/{name}")
    Map<String, Object> deleteCategory(@PathVariable String name) {
        currentUser.get().require(Permission.ADMIN_CATEGORIES);
        db.update("DELETE FROM categories WHERE LOWER(name) = LOWER(?)", name);
        return Json.map("success", true);
    }

    private void requireUnused(String category) {
        if (db.first("SELECT id FROM categories WHERE LOWER(name) = LOWER(?)", category) != null) {
            throw ApiException.conflict("A category with this name already exists.");
        }
    }
}
