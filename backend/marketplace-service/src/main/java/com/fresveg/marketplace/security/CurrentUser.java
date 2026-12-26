package com.fresveg.marketplace.security;

import com.fresveg.marketplace.support.ApiException;
import com.fresveg.marketplace.support.Db;
import java.util.List;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

/**
 * Finds out who is calling. Role and permissions always come from the database,
 * so that a change by an administrator works at once and not only after the next sign-in.
 */
@Component
public class CurrentUser {
    private final Db db;
    private final Roles roles;

    public CurrentUser(Db db, Roles roles) {
        this.db = db;
        this.roles = roles;
    }

    public User get() {
        User user = orNull();
        if (user == null) {
            throw ApiException.unauthorized("Please sign in to continue.");
        }
        return user;
    }

    /** Null for visitors who are not signed in. */
    public User orNull() {
        if (!(SecurityContextHolder.getContext().getAuthentication() instanceof JwtAuthenticationToken token)) {
            return null;
        }
        var row = db.first("SELECT id, email, display_name, phone, role, permissions FROM users WHERE id = ?",
                token.getToken().getSubject());
        if (row == null) {
            throw ApiException.unauthorized("Please sign in again.");
        }
        String role = row.text("role", Roles.CUSTOMER);
        List<String> permissions = row.json("permissions") == null
                ? roles.current().getOrDefault(role, List.of()) : Roles.clean(row.json("permissions"));
        return new User(row.text("id"), row.text("email"), row.text("display_name", "User"), row.text("phone", ""),
                role, permissions);
    }
}
