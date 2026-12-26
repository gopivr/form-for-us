package com.fresveg.marketplace.order;

import com.fresveg.marketplace.security.CurrentUser;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Json;
import com.fresveg.marketplace.support.Row;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/orders")
class OrderController {
    private final Orders orders;
    private final CurrentUser currentUser;
    private final Db db;

    OrderController(Orders orders, CurrentUser currentUser, Db db) {
        this.orders = orders;
        this.currentUser = currentUser;
        this.db = db;
    }

    @GetMapping
    List<Map<String, Object>> toHandle() {
        User user = currentUser.get();
        return orders.toHandle(user).stream().map(order -> Orders.json(order, user)).toList();
    }

    @GetMapping("/user/{userId}")
    List<Map<String, Object>> ofCustomer(@PathVariable String userId) {
        User user = currentUser.get();
        String customer = user.isAdmin() ? userId : user.requireSelf(userId);
        return orders.ofCustomer(customer).stream().map(order -> Orders.json(order, user)).toList();
    }

    @GetMapping("/{id}")
    Map<String, Object> get(@PathVariable String id) {
        User user = currentUser.get();
        Row order = orders.byId(id);
        if (order == null || !orders.mayRead(user, order)) {
            throw ApiException.notFound("Order");
        }
        return Orders.json(order, user);
    }

    /** Orders paid with Paystack are placed through /api/payment/paystack/initialize. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, Object> place(@RequestBody JsonNode body) {
        User user = currentUser.get();
        return Orders.json(orders.place(user, body, null), user);
    }

    @PutMapping("/{id}/status")
    Map<String, Object> changeStatus(@PathVariable String id, @RequestBody JsonNode body) {
        User user = currentUser.get();
        return Orders.json(orders.changeStatus(user, id, body), user);
    }

    @PutMapping("/{id}/verify-payment")
    Map<String, Object> confirmBankTransfer(@PathVariable String id) {
        User user = currentUser.get();
        return Orders.json(orders.confirmBankTransfer(user, id), user);
    }

    @PutMapping("/{id}/location")
    Map<String, Object> updateLocation(@PathVariable String id, @RequestBody JsonNode body) {
        return Json.map("success", true, "location", orders.updateLocation(currentUser.get(), id, body));
    }

    @DeleteMapping("/{id}")
    Map<String, Object> delete(@PathVariable String id) {
        currentUser.get().requireAdmin();
        db.update("DELETE FROM orders WHERE order_id = ?", id);
        return Json.map("success", true);
    }
}
