package com.fresveg.marketplace.notification;

import com.fresveg.marketplace.security.CurrentUser;
import com.fresveg.marketplace.security.User;
import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import com.fresveg.marketplace.support.Ids;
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

/** The messages behind the bell. People only see and change their own. */
@RestController
@RequestMapping("/api/notifications")
public class Notifications {
    private final Db db;
    private final CurrentUser currentUser;

    public Notifications(Db db, CurrentUser currentUser) {
        this.db = db;
        this.currentUser = currentUser;
    }

    /** Called by the other parts of this service. Does nothing without a recipient. */
    public void send(String userId, String type, String title, String message, String link) {
        if (userId != null && !userId.isBlank()) {
            insert(userId, type, title, message, link);
        }
    }

    @GetMapping("/user/{userId}")
    List<Map<String, Object>> list(@PathVariable String userId) {
        String id = currentUser.get().requireSelf(userId);
        return db.list("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 200", id).stream()
                .map(Notifications::json).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, Object> create(@RequestBody JsonNode body) {
        String title = Json.text(body, "title");
        if (title == null) {
            throw ApiException.badRequest("A title is required.");
        }
        User user = currentUser.get();
        String userId = user.requireSelf(Json.textOr(user.id(), body, "userId"));
        return json(insert(userId, Json.textOr("info", body, "type"), title, Json.textOr("", body, "message"),
                Json.textOr("/profile", body, "link")));
    }

    @PutMapping("/{id}/read")
    Map<String, Object> read(@PathVariable String id) {
        db.update("UPDATE notifications SET read = true WHERE id = ? AND user_id = ?", id, currentUser.get().id());
        return Json.map("success", true, "id", id);
    }

    @PutMapping("/user/{userId}/read-all")
    Map<String, Object> readAll(@PathVariable String userId) {
        db.update("UPDATE notifications SET read = true WHERE user_id = ?", currentUser.get().requireSelf(userId));
        return Json.map("success", true);
    }

    @DeleteMapping("/{id}")
    Map<String, Object> delete(@PathVariable String id) {
        db.update("DELETE FROM notifications WHERE id = ? AND user_id = ?", id, currentUser.get().id());
        return Json.map("success", true, "id", id);
    }

    private Row insert(String userId, String type, String title, String message, String link) {
        return db.first("""
                INSERT INTO notifications (id, user_id, title, message, type, read, link)
                VALUES (?, ?, ?, ?, ?, false, ?) RETURNING *""", Ids.next("notif"), userId, title, message, type, link);
    }

    private static Map<String, Object> json(Row row) {
        return Json.map("id", row.text("id"), "title", row.text("title"), "message", row.text("message"),
                "type", row.text("type"), "read", row.flag("read"), "link", row.text("link"),
                "createdAt", row.time("created_at"));
    }
}
