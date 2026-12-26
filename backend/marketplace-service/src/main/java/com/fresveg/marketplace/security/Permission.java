package com.fresveg.marketplace.security;

/** Keys as stored in the database and used by the web app. */
public final class Permission {
    public static final String PLACE_ORDERS = "orders:place";
    public static final String BOOK_FARMS = "farms:book";
    public static final String MANAGE_SHOP = "shop:manage";
    public static final String MANAGE_PRODUCTS = "catalog:manage";
    public static final String MANAGE_FARMS = "farms:manage";
    public static final String VIEW_PAYOUTS = "payouts:view";
    public static final String DELIVER = "delivery:fulfill";
    public static final String ADMIN_ANALYTICS = "admin:analytics";
    public static final String ADMIN_USERS = "admin:users";
    public static final String ADMIN_CATEGORIES = "admin:categories";
    public static final String ADMIN_PAYOUTS = "admin:payouts";

    private Permission() {
    }
}
