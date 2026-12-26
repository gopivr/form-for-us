package com.fresveg.marketplace.security;

import com.fresveg.marketplace.support.ApiException;
import java.util.Collection;

/** The signed-in person, with what they may do right now. */
public record User(String id, String email, String name, String phone, String role, Collection<String> permissions) {

    public boolean isAdmin() {
        return Roles.ADMIN.equals(role);
    }

    public boolean can(String permission) {
        return permissions.contains(permission);
    }

    public User require(String permission) {
        if (!can(permission)) {
            throw ApiException.forbidden();
        }
        return this;
    }

    public void requireAdmin() {
        if (!isAdmin()) {
            throw ApiException.forbidden();
        }
    }

    /** The web app identifies people by id and, in some places, by email. */
    public boolean is(String idOrEmail) {
        return id.equals(idOrEmail) || email.equalsIgnoreCase(idOrEmail);
    }

    /** Returns the id. */
    public String requireSelf(String idOrEmail) {
        if (!is(idOrEmail)) {
            throw ApiException.forbidden();
        }
        return id;
    }
}
