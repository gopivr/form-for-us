package com.fresveg.marketplace.payment;

import com.fresveg.marketplace.MarketplaceProperties;
import com.fresveg.marketplace.farm.Bookings;
import com.fresveg.marketplace.order.Orders;
import com.fresveg.marketplace.payment.Settlement.Target;
import com.fresveg.marketplace.security.CurrentUser;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Ids;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Payment on Paystack's own page, after which Paystack sends the customer back to the web app. */
@RestController
@RequestMapping("/api/payment/paystack")
class PaystackController {
    private static final Logger LOG = LoggerFactory.getLogger(PaystackController.class);

    private final Paystack paystack;
    private final Settlement settlement;
    private final Orders orders;
    private final Bookings bookings;
    private final Subscriptions subscriptions;
    private final CurrentUser currentUser;
    private final JsonMapper mapper;
    private final String siteUrl;

    PaystackController(Paystack paystack, Settlement settlement, Orders orders, Bookings bookings, Subscriptions subscriptions,
            CurrentUser currentUser, JsonMapper mapper, MarketplaceProperties properties) {
        this.paystack = paystack;
        this.settlement = settlement;
        this.orders = orders;
        this.bookings = bookings;
        this.subscriptions = subscriptions;
        this.currentUser = currentUser;
        this.mapper = mapper;
        this.siteUrl = properties.siteUrl().replaceAll("/+$", "");
    }

    /** Saves the order, booking or subscription as unpaid, and returns the page to pay it on. */
    @PostMapping("/initialize")
    Map<String, Object> initialize(@RequestBody JsonNode body) {
        paystack.requireConfigured();
        User user = currentUser.get();
        String type = Json.textOr("order", body, "orderType");
        String reference = "FV_" + System.currentTimeMillis() + "_" + Ids.hex();
        String id;
        BigDecimal amount;
        switch (type) {
            case "farm_subscription" -> {
                Row request = subscriptions.request(user, SubscriptionPlans.byId(Json.text(body, "planId")), Orders.PAYSTACK, reference);
                id = request.text("id");
                amount = request.number("amount");
            }
            case "farm_booking" -> {
                Row booking = bookings.book(user, body, reference);
                id = booking.text("id");
                amount = booking.number("total_amount");
            }
            case "order" -> {
                Row order = orders.place(user, body, reference);
                id = order.text("order_id");
                amount = order.number("total");
            }
            default -> throw ApiException.badRequest("Unknown payment type.");
        }
        JsonNode page = paystack.initialize(Json.map(
                "email", user.email(), "amount", amount.movePointRight(2).toBigIntegerExact(), "currency", "NGN", "reference", reference,
                "callback_url", siteUrl + "/payment/paystack-callback?type=" + type + "&targetId="
                        + URLEncoder.encode(id, StandardCharsets.UTF_8),
                "channels", List.of("card", "bank", "ussd", "bank_transfer"),
                "metadata", Json.map("orderType", type, "targetId", id)));
        return Json.map("success", true, "authorizationUrl", Json.text(page, "authorization_url"),
                "accessCode", Json.text(page, "access_code"), "reference", reference, "targetId", id, "orderType", type);
    }

    /** Works without signing in, because the session may have ended while the customer was paying. */
    @GetMapping("/verify/{reference}")
    Map<String, Object> verify(@PathVariable String reference) {
        paystack.requireConfigured();
        Target target = settlement.find(reference);
        if (target == null) {
            throw ApiException.notFound("Payment");
        }
        JsonNode transaction = paystack.verify(reference);
        String status = Json.textOr("", transaction, "status");
        Map<String, Object> result = Json.map("reference", reference, "orderType", target.type(), "targetId", target.id());
        if (status.equals("success")) {
            settlement.settle(transaction);
            result.putAll(Json.map("status", "SUCCESS", "isPaid", true,
                    "amount", Json.number(transaction, "amount").movePointLeft(2),
                    "channel", Json.textOr("card", transaction, "channel"),
                    "gatewayResponse", Json.textOr("Approved", transaction, "gateway_response")));
        } else if (Set.of("failed", "abandoned", "reversed").contains(status)) {
            result.putAll(Json.map("status", "FAILED", "isPaid", false,
                    "message", Json.textOr("Payment " + status, transaction, "gateway_response")));
        } else {
            result.putAll(Json.map("status", "PENDING", "isPaid", false));
        }
        return result;
    }

    /** Called by Paystack, also when the customer closes the browser after paying. */
    @PostMapping("/webhook")
    Map<String, Object> webhook(@RequestBody byte[] body,
            @RequestHeader(name = "x-paystack-signature", required = false) String signature) {
        paystack.requireConfigured();
        if (!paystack.isSignedByPaystack(body, signature)) {
            throw ApiException.unauthorized("Invalid signature.");
        }
        JsonNode event = mapper.readTree(body);
        if ("charge.success".equals(Json.text(event, "event"))) {
            try {
                settlement.settle(event.path("data"));
            } catch (ApiException e) {
                // Repeating the call would not help, so Paystack gets a success response.
                LOG.error("A Paystack payment needs attention: {} ({})", Json.text(event.path("data"), "reference"), e.getMessage());
            }
        }
        return Json.map("received", true);
    }
}
