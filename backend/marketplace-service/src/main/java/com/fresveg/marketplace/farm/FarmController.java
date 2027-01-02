package com.fresveg.marketplace.farm;

import com.fresveg.marketplace.security.CurrentUser;
import com.fresveg.marketplace.security.Permission;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Ids;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

/** Farms, visits and reviews. */
@RestController
@RequestMapping("/api/farms")
public class FarmController {
    private static final Map<String, String> LISTS = Map.ofEntries(
            Map.entry("accommodations", "accommodations"), Map.entry("crops", "crops"), Map.entry("fruits", "fruits"),
            Map.entry("livestock", "livestock"), Map.entry("kidsActivities", "kids_activities"),
            Map.entry("farmProducts", "farm_products"), Map.entry("stayList", "stay_list"),
            Map.entry("activities", "activities"), Map.entry("amenities", "amenities"),
            Map.entry("cropPhotos", "crop_photos"),
            Map.entry("livestockPhotos", "livestock_photos"), Map.entry("kidsPhotos", "kids_photos"),
            Map.entry("accommodationPhotos", "accommodation_photos"), Map.entry("gallery", "gallery"),
            Map.entry("equipment", "equipment"), Map.entry("securityTypes", "security_types"));

    private final Farms farms;
    private final Bookings bookings;
    private final CurrentUser currentUser;
    private final Db db;

    FarmController(Farms farms, Bookings bookings, CurrentUser currentUser, Db db) {
        this.farms = farms;
        this.bookings = bookings;
        this.currentUser = currentUser;
        this.db = db;
    }

    /**
     * Public farms; with vendorId all farms of the caller; with all=true every
     * farm, for administrators.
     */
    @GetMapping
    List<Map<String, Object>> list(@RequestParam(required = false) String vendorId,
            @RequestParam(defaultValue = "false") boolean all) {
        User user = currentUser.orNull();
        List<Row> found;
        if (all) {
            currentUser.get().requireAdmin();
            found = farms.all();
        } else if (vendorId != null && user != null && (user.is(vendorId) || user.isAdmin())) {
            found = farms.ofOwner(user.is(vendorId) ? user.id() : vendorId);
        } else {
            found = farms.allPublic().stream().filter(farm -> vendorId == null || vendorId.equals(farm.text("owner")))
                    .toList();
        }
        return found.stream().map(farm -> Farms.json(farm, manages(user, farm))).toList();
    }

    @GetMapping("/{id}")
    Map<String, Object> get(@PathVariable String id) {
        User user = currentUser.orNull();
        Row farm = farms.byId(id);
        if (farm == null || !farm.flag("is_public") && !manages(user, farm)) {
            throw ApiException.notFound("Farm");
        }
        return Farms.json(farm, manages(user, farm));
    }

    /**
     * Adds a farm, or changes the fields in the request when the id belongs to an
     * existing one.
     */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String, Object> save(@RequestBody JsonNode body) {
        User user = currentUser.get().require(Permission.MANAGE_FARMS);
        String id = Json.text(body, "id");
        Row existing = id == null ? null : farms.byId(id);
        if (existing != null && !manages(user, existing)) {
            throw ApiException.forbidden();
        }
        String name = Json.text(body, "farmName", "name");
        String location = Json.text(body, "location");
        if (existing == null) {
            if (name == null || location == null) {
                throw ApiException.badRequest("Farm name and location are required.");
            }
            id = Ids.next("farm");
            db.update("""
                    INSERT INTO farms (id, name, location, owner_id, vendor_id, vendor_name, vendor_email)
                    VALUES (?, ?, ?, ?, ?, ?, ?)""", id, name, location, user.id(), user.id(), user.name(),
                    user.email());
        }
        BigDecimal price = Json.number(body, "costPerPerson", "pricePerPerson");
        BigDecimal stayPrice = Json.number(body, "accommodationPrice");
        if (price != null && price.signum() < 0 || stayPrice != null && stayPrice.signum() < 0) {
            throw ApiException.badRequest("Prices cannot be negative.");
        }
        String costType = price == null ? null : price.signum() == 0 ? "free" : "payable";
        Boolean providesEquipment = body.has("providesEquipment") && !body.get("providesEquipment").isNull()
                ? body.get("providesEquipment").asBoolean()
                : null;
        Boolean isOpen = body.has("isOpen") && !body.get("isOpen").isNull()
                ? body.get("isOpen").asBoolean()
                : null;
        Boolean securityAvailable = body.has("securityAvailable") && !body.get("securityAvailable").isNull()
                ? body.get("securityAvailable").asBoolean()
                : null;
        db.update(
                """
                        UPDATE farms SET name = COALESCE(?, name), farm_name = COALESCE(?, farm_name, name),
                            location = COALESCE(?, location), image = COALESCE(?, image), description = COALESCE(?, description),
                            cost_per_person = COALESCE(?, cost_per_person), price_per_person = COALESCE(?, price_per_person),
                            cost_type = COALESCE(?, cost_type), accommodation_price = COALESCE(?, accommodation_price),
                            social_links = COALESCE(?::jsonb, social_links), visit_days = COALESCE(?, visit_days),
                            visit_timings = COALESCE(?, visit_timings), acres = COALESCE(?, acres),
                            current_crop = COALESCE(?, current_crop), current_crop_date = COALESCE(?, current_crop_date),
                            provides_equipment = COALESCE(?, provides_equipment), equipment_notes = COALESCE(?, equipment_notes),
                            is_open = COALESCE(?, is_open), opening_time = COALESCE(?, opening_time),
                            closing_time = COALESCE(?, closing_time), security_available = COALESCE(?, security_available),
                            security_details = COALESCE(?, security_details),
                            rating = COALESCE(?, rating), updated_at = now()
                        WHERE id = ?""",
                name, name, location, Json.text(body, "image"),
                body.hasNonNull("description") ? body.get("description").asString() : null, price, price, costType,
                stayPrice,
                body.path("socialLinks").isObject() ? body.get("socialLinks") : null,
                Json.text(body, "visitDays"), Json.text(body, "visitTimings"),
                body.hasNonNull("acres") ? body.get("acres").asString() : null,
                body.hasNonNull("currentCrop") ? body.get("currentCrop").asString() : null,
                body.hasNonNull("currentCropDate") ? body.get("currentCropDate").asString() : null,
                providesEquipment,
                body.hasNonNull("equipmentNotes") ? body.get("equipmentNotes").asString() : null,
                isOpen,
                Json.text(body, "openingTime"),
                Json.text(body, "closingTime"),
                securityAvailable,
                body.hasNonNull("securityDetails") ? body.get("securityDetails").asString() : null,
                user.isAdmin() ? Json.number(body, "rating") : null, id); // owners cannot rate themselves
        for (var list : LISTS.entrySet()) {
            if (body.path(list.getKey()).isArray()) {
                db.update("UPDATE farms SET " + list.getValue() + " = ?::jsonb WHERE id = ?", body.get(list.getKey()),
                        id);
            }
        }
        return Farms.json(farms.byId(id), true);
    }

    @DeleteMapping("/{id}")
    Map<String, Object> delete(@PathVariable String id) {
        User user = currentUser.get();
        Row farm = farms.byId(id);
        if (farm != null) {
            if (!manages(user, farm)) {
                throw ApiException.forbidden();
            }
            db.update("DELETE FROM farms WHERE id = ?", id);
        }
        return Json.map("success", true, "id", id);
    }

    @GetMapping("/bookings/all")
    List<Map<String, Object>> listBookings() {
        return bookings.list(currentUser.orNull());
    }

    @PostMapping({ "/bookings", "/book" })
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, Object> book(@RequestBody JsonNode body) {
        return Bookings.json(bookings.book(currentUser.get(), body, null));
    }

    @PostMapping("/bookings/{id}/cancel")
    Map<String, Object> cancelBooking(@PathVariable String id, @RequestBody(required = false) JsonNode body) {
        String reason = body == null ? "" : Json.textOr("", body, "reason", "cancellationReason");
        return Bookings.json(bookings.cancel(currentUser.get(), id, reason));
    }

    @DeleteMapping("/bookings/{id}")
    Map<String, Object> deleteBooking(@PathVariable String id) {
        bookings.delete(currentUser.get(), id);
        return Json.map("success", true, "bookingId", id);
    }

    @GetMapping("/{farmId}/reviews")
    List<Map<String, Object>> reviews(@PathVariable String farmId) {
        return db.list("SELECT * FROM farm_reviews WHERE farm_id = ? ORDER BY created_at DESC", farmId).stream()
                .map(FarmController::review).toList();
    }

    @PostMapping("/{farmId}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, Object> addReview(@PathVariable String farmId, @RequestBody JsonNode body) {
        User user = currentUser.get().require(Permission.BOOK_FARMS);
        Row farm = farms.byId(farmId);
        if (farm == null) {
            throw ApiException.notFound("Farm");
        }
        if (user.id().equals(farm.text("owner"))) {
            throw ApiException.badRequest("You cannot review your own farm.");
        }
        BigDecimal rating = Json.number(body, "rating");
        if (rating == null || rating.compareTo(BigDecimal.ONE) < 0 || rating.compareTo(BigDecimal.valueOf(5)) > 0) {
            throw ApiException.badRequest("Please choose a rating from 1 to 5.");
        }
        return review(db.first("""
                INSERT INTO farm_reviews (id, farm_id, user_id, user_name, rating, comment)
                VALUES (?, ?, ?, ?, ?, ?) RETURNING *""",
                Ids.next("rev"), farmId, user.id(), user.name(), rating, Json.textOr("", body, "comment")));
    }

    @DeleteMapping("/reviews/{id}")
    Map<String, Object> deleteReview(@PathVariable String id) {
        User user = currentUser.get();
        Row review = db.first("SELECT user_id, farm_id FROM farm_reviews WHERE id = ?", id);
        if (review != null) {
            Row farm = farms.byId(review.text("farm_id"));
            if (!user.isAdmin() && !user.id().equals(review.text("user_id"))
                    && (farm == null || !manages(user, farm))) {
                throw ApiException.forbidden();
            }
            db.update("DELETE FROM farm_reviews WHERE id = ?", id);
        }
        return Json.map("success", true, "reviewId", id);
    }

    private static boolean manages(User user, Row farm) {
        return user != null
                && (user.isAdmin() || user.can(Permission.MANAGE_FARMS) && user.id().equals(farm.text("owner")));
    }

    private static Map<String, Object> review(Row row) {
        String name = row.text("user_name", "Verified Visitor");
        return Json.map("id", row.text("id"), "farmId", row.text("farm_id"), "userId", row.text("user_id"),
                "userName", name, "reviewerName", name, "rating", row.number("rating"), "comment", row.text("comment"),
                "createdAt", row.time("created_at"),
                "date", LocalDate.ofInstant(row.time("created_at"), ZoneOffset.UTC));
    }
}
