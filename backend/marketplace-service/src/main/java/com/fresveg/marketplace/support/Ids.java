package com.fresveg.marketplace.support;

import java.security.SecureRandom;

public final class Ids {
    private static final SecureRandom RANDOM = new SecureRandom();

    private Ids() {
    }

    /** For example prod_1766700000000_9f3a61c2d4e5. */
    public static String next(String prefix) {
        return prefix + "_" + System.currentTimeMillis() + "_" + hex();
    }

    public static String hex() {
        return "%012x".formatted(RANDOM.nextLong(1L << 48));
    }

    /** Six digits, for codes sent by email or SMS. */
    public static String code() {
        return String.valueOf(RANDOM.nextInt(100_000, 1_000_000));
    }
}
