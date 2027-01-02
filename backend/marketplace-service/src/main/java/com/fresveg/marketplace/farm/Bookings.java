package com.fresveg.marketplace.farm;

import com.fresveg.marketplace.notification.Notifications;
import com.fresveg.marketplace.order.Orders;
import com.fresveg.marketplace.security.Permission;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Ids;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;

/** Farm visits, with or without staying the night. */
@Component
public class Bookings {
    private static final int MAX_VISITORS = 500;
    /** Unpaid Paystack bookings hold their rooms for an hour. */
    private static final String ACTIVE =
            "(COALESCE(status, 'confirmed') = 'confirmed' OR status = 'pending' AND created_at > now() - interval '1 hour')";
    private static final Pattern NUMBER = Pattern.compile("\\d{1,9}(\\.\\d{1,9})?");

    private final Db db;
    private final Farms farms;
    private final Notifications notifications;

    Bookings(Db db, Farms farms, Notifications notifications) {
        this.db = db;
        this.farms = farms;
        this.notifications = notifications;
    }

    /** Full details of the viewer's own bookings and farms; for others only what shows how busy a day is. */
    List<Map<String, Object>> list(User viewer) {
        String id = viewer == null ? "" : viewer.id();
        boolean admin = viewer != null && viewer.isAdmin();
        return db.list("""
                SELECT b.*, COALESCE(NULLIF(f.owner_id, ''), f.vendor_id, b.vendor_id) AS owner,
                    COALESCE(NULLIF(b.user_phone, ''), cu.phone, '') AS resolved_phone,
                    COALESCE(cu.photo_url, '') AS customer_photo_url
                FROM farm_bookings b
                LEFT JOIN farms f ON f.id = b.farm_id
                LEFT JOIN users cu ON cu.id = COALESCE(b.customer_id, b.user_id)
                WHERE ? OR COALESCE(b.customer_id, b.user_id) = ? OR COALESCE(NULLIF(f.owner_id, ''), f.vendor_id, b.vendor_id) = ? OR %s
                ORDER BY b.created_at DESC""".formatted(ACTIVE.replace("status", "b.status").replace("created_at", "b.created_at")),
                admin, id, id).stream()
                .map(booking -> admin || id.equals(customer(booking)) || id.equals(booking.text("owner"))
                        ? json(booking) : occupancy(booking))
                .toList();
    }

    /** @param paystackReference only for payments with Paystack, which confirm the booking later */
    @Transactional
    public Row book(User user, JsonNode body, String paystackReference) {
        user.require(Permission.BOOK_FARMS);
        String farmId = Json.text(body, "farmId");
        // The lock makes two people who want the last room take turns.
        if (farmId == null || db.first("SELECT id FROM farms WHERE id = ? FOR UPDATE", farmId) == null) {
            throw ApiException.notFound("Farm");
        }
        Row farm = farms.byId(farmId);
        if (!farm.flag("is_public")) {
            throw ApiException.conflict("This farm does not accept visits at the moment.");
        }
        if (Boolean.FALSE.equals(farm.get("is_open"))) {
            throw ApiException.conflict("This farm is temporarily closed for bookings. Please check back later.");
        }
        if (user.id().equals(farm.text("owner"))) {
            throw ApiException.badRequest("You cannot book a visit to your own farm.");
        }
        LocalDate date = date(Json.textOr("", body, "date", "visitDate"));
        Integer requested = Json.integer(body, "visitorsCount", "guests");
        int visitors = requested == null ? 1 : requested;
        if (visitors < 1 || visitors > MAX_VISITORS) {
            throw ApiException.badRequest("Please enter a valid number of visitors.");
        }

        BigDecimal total = Farms.pricePerPerson(farm).multiply(BigDecimal.valueOf(visitors));
        boolean stay = Boolean.TRUE.equals(Json.bool(body, "includeStay"));
        String room = "";
        int rooms = 0;
        if (stay) {
            Integer wanted = Json.integer(body, "roomsBooked");
            rooms = wanted == null ? 1 : wanted;
            if (rooms < 1) {
                throw ApiException.badRequest("Please enter a valid number of rooms.");
            }
            JsonNode accommodation = accommodation(farm, Json.textOr("", body, "accommodationTitle"));
            room = Json.textOr("Selected Stay", accommodation, "title");
            int available = Math.max(1, numberIn(Json.textOr("", accommodation, "roomQuantity")).intValue());
            if (rooms > available - bookedRooms(farmId, date, room)) {
                throw ApiException.conflict("Rooms are unavailable on this day. Please choose another date or fewer rooms.");
            }
            BigDecimal price = accommodation == null ? farm.number("accommodation_price", BigDecimal.ZERO)
                    : numberIn(Json.textOr("", accommodation, "price"));
            total = total.add(price.multiply(BigDecimal.valueOf(rooms)));
        }
        total = total.setScale(2, RoundingMode.HALF_UP);
        Orders.requireExpectedTotal(total, Json.number(body, "totalAmount", "totalPrice"));

        boolean online = paystackReference != null;
        if (online && total.signum() == 0) {
            throw ApiException.badRequest("This visit is free, so there is nothing to pay.");
        }
        String id = Ids.next("book");
        String phone = Json.textOr(user.phone(), body, "customerPhone", "userPhone", "phone");
        db.update("""
                INSERT INTO farm_bookings (id, farm_id, farm_name, vendor_id, vendor_name, user_id, customer_id, user_name,
                    customer_name, user_email, customer_email, user_phone, visit_date, date, guests, visitors_count,
                    total_price, total_amount, include_stay, accommodation_title, rooms_booked, payment_method,
                    payment_status, payment_details, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?::jsonb, ?)""",
                id, farmId, Farms.name(farm), farm.text("owner"), farm.text("vendor_name", "Farm Host"), user.id(), user.id(),
                user.name(), user.name(), user.email(), user.email(), phone, date.toString(), date.toString(), visitors, visitors,
                total, total, stay, room, rooms,
                online ? Orders.PAYSTACK : total.signum() == 0 ? "Free Entry" : "Cash on Visit",
                online ? Json.map("gateway", Orders.PAYSTACK, "reference", paystackReference, "initiatedAt", Instant.now()) : Map.of(),
                online ? "pending" : "confirmed");
        Row booking = byId(id);
        if (!online) {
            notifications.send(user.id(), "farm", "🌾 Farm Visit Booking Confirmed", "Your visit to \"%s\" on %s for %d guest(s) is confirmed."
                    .formatted(Farms.name(farm), date, visitors), "/profile?tab=farms");
            notifyOwner(booking);
        }
        return booking;
    }

    /** After Paystack has confirmed the payment. The caller holds a lock on the row. */
    public void markPaid(Row booking, Map<String, Object> payment) {
        db.update("""
                UPDATE farm_bookings SET payment_status = 'paid', status = 'confirmed',
                    payment_details = COALESCE(payment_details, '{}') || ?::jsonb
                WHERE id = ?""", payment, booking.text("id"));
        notifications.send(customer(booking), "farm", "🌿 Farm Booking Confirmed via Paystack!",
                "Your visit to %s on %s has been paid (₦%s) and confirmed.".formatted(
                        booking.text("farm_name"), booking.text("visit_date"), booking.number("total_amount")), "/visit-farms");
        notifyOwner(booking);
    }

    @Transactional
    public Row cancel(User user, String id, String rawReason) {
        Row booking = byId(id);
        if (booking == null) {
            throw ApiException.notFound("Booking");
        }
        Row farm = farms.byId(booking.text("farm_id"));
        if (!user.isAdmin() && !user.id().equals(customer(booking))
                && (farm == null || !user.id().equals(farm.text("owner")))) {
            throw ApiException.forbidden();
        }
        String reason = rawReason == null ? "" : rawReason.trim();
        if (reason.isEmpty()) {
            throw ApiException.badRequest("Please provide a reason for cancelling this booking.");
        }
        db.update("""
                UPDATE farm_bookings
                SET status = 'cancelled', cancellation_reason = ?, cancelled_at = now()
                WHERE id = ?""", reason, id);
        Row updated = byId(id);
        notifications.send(updated.text("vendor_id"), "farm",
                "Booking Cancelled by Customer",
                "%s cancelled their booking for \"%s\" on %s. Reason: %s"
                        .formatted(updated.text("customer_name", "Customer"), updated.text("farm_name"), updated.text("visit_date"), reason),
                "/bookings");
        return updated;
    }

    void delete(User user, String id) {
        Row booking = byId(id);
        if (booking == null) {
            return;
        }
        Row farm = farms.byId(booking.text("farm_id"));
        if (!user.isAdmin() && !user.id().equals(customer(booking))
                && (farm == null || !user.id().equals(farm.text("owner")))) {
            throw ApiException.forbidden();
        }
        db.update("DELETE FROM farm_bookings WHERE id = ?", id);
    }

    private Row byId(String id) {
        return db.first("SELECT * FROM farm_bookings WHERE id = ?", id);
    }

    private void notifyOwner(Row booking) {
        notifications.send(booking.text("vendor_id"), "farm", "🌾 New Farm Visit Booking Received",
                "%s booked a visit slot for \"%s\" on %s.".formatted(booking.text("customer_name"), booking.text("farm_name"),
                        booking.text("visit_date")), "/profile?tab=farms");
    }

    private int bookedRooms(String farmId, LocalDate date, String room) {
        return db.list("""
                SELECT accommodation_title, rooms_booked FROM farm_bookings
                WHERE farm_id = ? AND LEFT(COALESCE(date, visit_date), 10) = ? AND include_stay AND\s""" + ACTIVE, farmId, date.toString())
                .stream().filter(booking -> isSameRoom(booking.text("accommodation_title", ""), room))
                // Older bookings did not store the number of rooms.
                .mapToInt(booking -> Math.max(1, booking.integer("rooms_booked", 1))).sum();
    }

    private static JsonNode accommodation(Row farm, String title) {
        JsonNode all = farm.array("accommodations");
        return all.valueStream().filter(a -> isSameRoom(Json.textOr("", a, "title"), title)).findFirst().orElse(all.get(0));
    }

    private static boolean isSameRoom(String a, String b) {
        return shortTitle(a).equals(shortTitle(b));
    }

    /** Without additions such as "(2 persons)". */
    private static String shortTitle(String title) {
        return title.toLowerCase().replaceAll("\\([^)]*\\)", "").strip();
    }

    /** Prices are typed freely, for example "₦5,000 / night". Reads them like the booking pages do. */
    static BigDecimal numberIn(String text) {
        var matcher = NUMBER.matcher(text.replaceAll("[^0-9.]", ""));
        return matcher.lookingAt() ? new BigDecimal(matcher.group()) : BigDecimal.ZERO;
    }

    private static LocalDate date(String text) {
        try {
            LocalDate date = LocalDate.parse(text.length() > 10 ? text.substring(0, 10) : text);
            // One day of tolerance, because the visitor's time zone is unknown.
            if (!date.isBefore(LocalDate.now(ZoneOffset.UTC).minusDays(1))) {
                return date;
            }
        } catch (DateTimeParseException e) {
            // Reported below.
        }
        throw ApiException.badRequest("Please choose a valid visit date.");
    }

    private static String customer(Row booking) {
        return booking.text("customer_id", booking.text("user_id"));
    }

    private static Map<String, Object> occupancy(Row booking) {
        return Json.map("farmId", booking.text("farm_id"), "farmName", booking.text("farm_name", "Local Farm"),
                "date", date(booking), "visitDate", date(booking), "visitorsCount", visitors(booking),
                "includeStay", booking.flag("include_stay"), "accommodationTitle", booking.text("accommodation_title", ""),
                "roomsBooked", booking.integer("rooms_booked", 0), "status", booking.text("status", "confirmed"));
    }

    static Map<String, Object> json(Row booking) {
        String name = booking.text("customer_name", booking.text("user_name", "Customer"));
        String email = booking.text("customer_email", booking.text("user_email", ""));
        String phone = booking.columns().containsKey("resolved_phone")
                ? booking.text("resolved_phone", "")
                : booking.text("user_phone", "");
        String photo = booking.columns().containsKey("customer_photo_url")
                ? booking.text("customer_photo_url", "")
                : "";
        BigDecimal total = booking.number("total_amount", booking.number("total_price", BigDecimal.ZERO));
        Map<String, Object> json = Json.map("id", booking.text("id"), "bookingId", booking.text("id"));
        json.putAll(occupancy(booking));
        json.putAll(Json.map("vendorId", booking.text("vendor_id"), "vendorName", booking.text("vendor_name"),
                "userId", customer(booking), "customerId", customer(booking), "userName", name, "customerName", name,
                "userEmail", email, "customerEmail", email, "userPhone", phone, "customerPhone", phone,
                "customerImage", photo, "customerPhotoUrl", photo,
                "guests", visitors(booking), "totalPrice", total, "totalAmount", total,
                "paymentMethod", booking.text("payment_method", "Paystack Online"),
                "paymentStatus", booking.text("payment_status", "pending"),
                "cancellationReason", booking.text("cancellation_reason", ""),
                "cancelledAt", booking.time("cancelled_at"),
                "createdAt", booking.time("created_at")));
        return json;
    }

    private static String date(Row booking) {
        return booking.text("date", booking.text("visit_date", ""));
    }

    private static int visitors(Row booking) {
        return booking.integer("visitors_count", booking.integer("guests", 1));
    }
}
