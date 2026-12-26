package com.fresveg.marketplace.security;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class RolesTest {
    @Test
    void everyDefaultPermissionExists() {
        var known = Roles.PERMISSIONS.stream().map(Roles.PermissionInfo::key).toList();
        assertThat(Roles.DEFAULTS.keySet()).isEqualTo(Roles.ROLES.keySet());
        Roles.DEFAULTS.values().forEach(permissions -> assertThat(known).containsAll(permissions));
    }
}
