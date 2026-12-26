package com.fresveg.marketplace;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;
import tools.jackson.databind.JsonNode;

/** Uses the API as the web app does, with people in every role. */
@Testcontainers
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class MarketplaceApplicationIT {
    private static final FakeServices FAKES = new FakeServices();
    private static final String PAYSTACK_KEY = "sk_test_example";
    private static final AtomicInteger NUMBER = new AtomicInteger();

    @Container
    static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer(DockerImageName
            .parse(System.getenv().getOrDefault("TEST_POSTGRES_IMAGE", "postgres:17-alpine")).asCompatibleSubstituteFor("postgres"));

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("DB_URL", POSTGRES::getJdbcUrl);
        registry.add("DB_USER", POSTGRES::getUsername);
        registry.add("DB_PASSWORD", POSTGRES::getPassword);
        registry.add("SITE_URL", () -> "https://shop.example.test");
        registry.add("OIDC_ISSUER_URI", () -> FakeServices.ISSUER);
        registry.add("OIDC_JWK_SET_URI", () -> FAKES.url() + "/jwks");
        registry.add("KEYCLOAK_URL", FAKES::url);
        registry.add("KEYCLOAK_ADMIN_PASSWORD", () -> "test");
        registry.add("OTP_SECRET", () -> "test-secret-for-verification-codes");
        registry.add("PAYSTACK_SECRET_KEY", () -> PAYSTACK_KEY);
        registry.add("marketplace.paystack.url", FAKES::url);
        registry.add("marketplace.verification.show-codes", () -> true);
    }

    record Response(int status, JsonNode json) {
        String text(String field) {
            return json.path(field).asString("");
        }
    }

    record Person(String id, String email, String token) {}

    @LocalServerPort
    int port;

    @Autowired
    JdbcTemplate jdbc;

    private Person customer;
    private Person vendor;
    private Person otherVendor;
    private Person rider;
    private Person admin;

    @BeforeEach
    void register() {
        FAKES.paymentStatus = "success";
        FAKES.currency = "NGN";
        customer = person("customer");
        vendor = person("vendor");
        otherVendor = person("vendor");
        rider = person("delivery_person");
        admin = person("customer");
        jdbc.update("UPDATE users SET role = 'admin' WHERE id = ?", admin.id());
    }

    @Test
    void showsTheStarterCatalogToEveryone() {
        assertThat(get(null, "/api/products").json().size()).isGreaterThanOrEqualTo(37);
        assertThat(get(null, "/api/products/categories").json().size()).isGreaterThanOrEqualTo(18);
        assertThat(get(null, "/api/health").text("status")).isEqualTo("ok");
        assertThat(get(null, "/actuator/health/readiness").status()).isEqualTo(200);
    }

    @Test
    void everythingPrivateNeedsAValidToken() {
        for (String path : List.of("/api/orders", "/api/auth/me", "/api/auth/users", "/api/carts/x", "/api/notifications/user/x",
                "/api/payouts/admin/all", "/api/auth/admin/analytics", "/api/subscriptions/status/x")) {
            assertThat(get(null, path).status()).as(path).isEqualTo(401);
        }
        String id = customer.id();
        String email = customer.email();
        assertThat(get(new Person(id, email, FAKES.token(id, email, true, c -> c.claim("typ", "ID"))), "/api/auth/me").status()).isEqualTo(401);
        assertThat(get(new Person(id, email, FAKES.token(id, email, true, c -> c.claim("azp", "other"))), "/api/auth/me").status()).isEqualTo(401);
        assertThat(get(new Person(id, email, FAKES.token(id, email, true, c -> c.issuer("https://evil.test"))), "/api/auth/me").status()).isEqualTo(401);
        assertThat(get(customer, "/api/auth/me").text("email")).isEqualTo(email);
    }

    @Test
    void nobodyCanMakeThemselvesAdministrator() {
        Response registered = post(null, "/api/auth/register", Map.of("email", "boss@example.test", "password", "secret123",
                "displayName", "Boss", "role", "admin"));
        assertThat(registered.json().path("user").path("role").asString()).isEqualTo("customer");
        assertThat(put(customer, "/api/auth/users/" + customer.id() + "/role", Map.of("role", "admin")).status()).isEqualTo(403);
        put(customer, "/api/auth/user/" + customer.id(), Map.of("role", "admin", "permissions", List.of("admin:users"), "displayName", "New"));
        Response me = get(customer, "/api/auth/me");
        assertThat(me.text("role")).isEqualTo("customer");
        assertThat(me.text("displayName")).isEqualTo("New");
        for (String path : List.of("/api/auth/users", "/api/payouts/admin/all", "/api/payouts/admin/summary",
                "/api/auth/admin/analytics", "/api/subscriptions/admin/pending", "/api/auth/user/" + vendor.id(),
                "/api/carts/" + vendor.id(), "/api/notifications/user/" + vendor.id(), "/api/orders/user/" + vendor.id(),
                "/api/payouts/vendor/" + vendor.id(), "/api/subscriptions/status/" + vendor.id())) {
            assertThat(get(customer, path).status()).as(path).isEqualTo(403);
        }
        assertThat(get(admin, "/api/auth/users").status()).isEqualTo(200);
    }

    @Test
    void signsInAndRefreshesAndResetsThePassword() {
        assertThat(post(null, "/api/auth/login", Map.of("email", customer.email(), "password", "wrong-password")).status()).isEqualTo(401);
        Response login = post(null, "/api/auth/login", Map.of("email", customer.email().toUpperCase(), "password", "secret123"));
        assertThat(login.status()).isEqualTo(200);
        assertThat(post(null, "/api/auth/refresh", Map.of("refreshToken", login.text("refreshToken"))).text("token")).isNotEmpty();
        assertThat(post(null, "/api/auth/refresh", Map.of("refreshToken", "wrong")).status()).isEqualTo(401);
        assertThat(post(null, "/api/auth/register", Map.of("email", customer.email(), "password", "secret123")).status()).isEqualTo(409);

        String code = post(null, "/api/auth/forgot-password", Map.of("email", customer.email())).text("devOtp");
        String wrong = code.equals("000000") ? "000001" : "000000";
        assertThat(post(null, "/api/auth/reset-password", Map.of("email", customer.email(), "otp", wrong, "newPassword", "changed123")).status()).isEqualTo(400);
        assertThat(post(null, "/api/auth/reset-password", Map.of("email", customer.email(), "otp", code, "newPassword", "changed123")).status()).isEqualTo(200);
        assertThat(post(null, "/api/auth/reset-password", Map.of("email", customer.email(), "otp", code, "newPassword", "again123")).status()).isEqualTo(400);
        assertThat(post(null, "/api/auth/login", Map.of("email", customer.email(), "password", "changed123")).status()).isEqualTo(200);
    }

    /** Accounts from before Keycloak have another id, which is replaced everywhere once the address is confirmed. */
    @Test
    void takesOverAnOlderAccountOnlyWithAConfirmedAddress() {
        String email = "old" + NUMBER.incrementAndGet() + "@example.test";
        jdbc.update("INSERT INTO users (id, email, display_name, role) VALUES ('old-id', ?, 'Old', 'vendor')", email);
        jdbc.update("INSERT INTO products (id, name, price, category, vendor_id) VALUES ('old-product', 'Yam', 5, 'Roots', 'old-id')");
        FAKES.logins.put(email, new FakeServices.Login("new-id", email, "secret123", false));
        assertThat(post(null, "/api/auth/login", Map.of("email", email, "password", "secret123")).status()).isEqualTo(409);

        String code = post(null, "/api/auth/forgot-password", Map.of("email", email)).text("devOtp");
        assertThat(post(null, "/api/auth/reset-password", Map.of("email", email, "otp", code, "newPassword", "changed123")).status()).isEqualTo(200);
        Response login = post(null, "/api/auth/login", Map.of("email", email, "password", "changed123"));
        assertThat(login.json().path("user").path("role").asString()).isEqualTo("vendor");
        assertThat(jdbc.queryForObject("SELECT vendor_id FROM products WHERE id = 'old-product'", String.class)).isEqualTo("new-id");
    }

    @Test
    void vendorsManageOnlyTheirOwnProducts() {
        String product = product(vendor, 1000, 10);
        assertThat(post(customer, "/api/products", Map.of("name", "X", "price", 1, "category", "Fruits")).status()).isEqualTo(403);
        assertThat(put(otherVendor, "/api/products/" + product, Map.of("price", 1)).status()).isEqualTo(403);
        assertThat(delete(otherVendor, "/api/products/" + product).status()).isEqualTo(403);
        assertThat(put(vendor, "/api/products/" + product, Map.of("price", 1200)).status()).isEqualTo(200);
        assertThat(get(null, "/api/products/" + product).json().path("price").asInt()).isEqualTo(1200);
        assertThat(delete(vendor, "/api/products/" + product).status()).isEqualTo(200);
        assertThat(get(null, "/api/products/" + product).status()).isEqualTo(404);
    }

    @Test
    void anOrderGoesFromTheVendorThroughTheRiderToTheCustomer() {
        String product = product(vendor, 1000, 5);
        Map<String, Object> cheating = Map.of("items", List.of(Map.of("id", product, "quantity", 2, "price", 1)), "total", 2, "address", "Lagos");
        assertThat(post(customer, "/api/orders", cheating).status()).isEqualTo(409);

        Response placed = post(customer, "/api/orders", order(product, 2, 2000, "Cash on Delivery"));
        assertThat(placed.status()).isEqualTo(201);
        assertThat(placed.json().path("total").asInt()).isEqualTo(2000);
        String path = "/api/orders/" + placed.text("orderId");
        assertThat(stock(product)).isEqualTo(3);
        assertThat(post(customer, "/api/orders", order(product, 4, 4000, "Cash on Delivery")).status()).isEqualTo(409);

        assertThat(get(otherVendor, path).status()).isEqualTo(404);
        assertThat(get(rider, path).status()).isEqualTo(404);
        assertThat(get(vendor, "/api/orders").json().size()).isEqualTo(1);
        assertThat(put(customer, path + "/status", Map.of("status", "delivered")).status()).isEqualTo(403);
        assertThat(put(vendor, path + "/status", Map.of("status", "delivered", "deliveryStatus", "delivered")).status()).isEqualTo(400);
        assertThat(put(vendor, path + "/status", Map.of("status", "processing", "deliveryStatus", "requested")).status()).isEqualTo(200);

        assertThat(get(rider, path).status()).isEqualTo(200);
        assertThat(get(rider, path).text("customerPhone")).isEmpty();
        assertThat(put(rider, path + "/status", Map.of("status", "dispatched", "deliveryStatus", "accepted")).status()).isEqualTo(200);
        Person otherRider = person("delivery_person");
        assertThat(put(otherRider, path + "/status", Map.of("status", "dispatched", "deliveryStatus", "accepted")).status()).isIn(403, 409);
        assertThat(get(rider, path).text("customerPhone")).isEqualTo("+2348012345678");
        assertThat(put(rider, path + "/location", Map.of("lat", 6.5, "lng", 3.4)).status()).isEqualTo(200);
        assertThat(put(customer, path + "/location", Map.of("lat", 1, "lng", 1)).status()).isEqualTo(403);
        assertThat(get(customer, path).json().path("deliveryBoyLocation").path("lat").asDouble()).isEqualTo(6.5);
        assertThat(put(rider, path + "/status", Map.of("deliveryStatus", "delivered", "riderEarning", 99999)).status()).isEqualTo(200);
        Response delivered = get(customer, path);
        assertThat(delivered.text("status")).isEqualTo("delivered");
        assertThat(delivered.json().path("riderEarning").asInt()).isEqualTo(500);
        assertThat(get(customer, "/api/notifications/user/" + customer.id()).json().size()).isEqualTo(2);
    }

    @Test
    void onlyOneOfTwoCustomersGetsTheLastPiece() throws Exception {
        String product = product(vendor, 100, 1);
        Person second = person("customer");
        assertThat(atTheSameTime(() -> post(customer, "/api/orders", order(product, 1, 100, "Cash on Delivery")).status(),
                () -> post(second, "/api/orders", order(product, 1, 100, "Cash on Delivery")).status()))
                .containsExactlyInAnyOrder(201, 409);
        assertThat(stock(product)).isZero();
    }

    @Test
    void theVendorConfirmsABankTransferOnce() {
        String product = product(vendor, 1000, 5);
        var order = new HashMap<>(order(product, 1, 1000, "Vendor Bank Transfer (NUBAN)"));
        order.put("paymentStatus", "paid");
        assertThat(post(customer, "/api/orders", order).status()).isEqualTo(400); // no reference
        order.put("paymentDetails", Map.of("utrNumber", "UTR1"));
        Response placed = post(customer, "/api/orders", order);
        assertThat(placed.text("paymentStatus")).isEqualTo("pending_verification");
        String path = "/api/orders/" + placed.text("orderId") + "/verify-payment";
        assertThat(put(customer, path, Map.of()).status()).isEqualTo(403);
        assertThat(put(otherVendor, path, Map.of()).status()).isEqualTo(403);
        put(vendor, path, Map.of());
        assertThat(put(vendor, path, Map.of()).text("paymentStatus")).isEqualTo("paid");

        Response payouts = get(vendor, "/api/payouts/vendor/" + vendor.id());
        assertThat(payouts.json().path("payouts").size()).isEqualTo(1);
        assertThat(payouts.json().path("summary").path("pendingAmount").asInt()).isEqualTo(900);
        String disburse = "/api/payouts/" + payouts.json().path("payouts").get(0).path("id").asString() + "/disburse";
        assertThat(post(vendor, disburse, Map.of()).status()).isEqualTo(403);
        assertThat(post(admin, disburse, Map.of("utrNumber", "T1")).status()).isEqualTo(200);
        assertThat(post(admin, disburse, Map.of("utrNumber", "T2")).status()).isEqualTo(409);
    }

    @Test
    void paystackConfirmsAnOrderExactlyOnce() throws Exception {
        String product = product(vendor, 1000, 5);
        var request = new HashMap<>(order(product, 2, 2000, "Paystack"));
        request.put("orderType", "order");
        Response started = post(customer, "/api/payment/paystack/initialize", request);
        assertThat(started.status()).isEqualTo(200);
        String reference = started.text("reference");
        assertThat(FAKES.payments.get(reference).get("amount").asInt()).isEqualTo(200_000);
        String path = "/api/orders/" + started.text("targetId");
        assertThat(put(vendor, path + "/status", Map.of("status", "processing")).status()).isEqualTo(409);
        assertThat(put(vendor, path + "/verify-payment", Map.of()).status()).isEqualTo(409);

        String verify = "/api/payment/paystack/verify/" + reference;
        FAKES.currency = "USD";
        assertThat(get(null, verify).status()).isEqualTo(409);
        FAKES.currency = "NGN";
        FAKES.paymentStatus = "abandoned";
        assertThat(get(null, verify).text("status")).isEqualTo("FAILED");
        assertThat(get(customer, path).text("paymentStatus")).isEqualTo("pending");
        FAKES.paymentStatus = "success";

        String event = FakeServices.MAPPER.writeValueAsString(Map.of("event", "charge.success", "data", FAKES.transaction(reference)));
        assertThat(webhook(event, "wrong")).isEqualTo(401);
        assertThat(atTheSameTime(() -> webhook(event, sign(event)), () -> get(null, verify).status())).containsExactly(200, 200);
        assertThat(webhook(event, sign(event))).isEqualTo(200);
        assertThat(get(customer, path).text("paymentStatus")).isEqualTo("paid");
        assertThat(stock(product)).isEqualTo(3);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM vendor_payouts WHERE order_id = ?", Integer.class, started.text("targetId"))).isEqualTo(1);
    }

    @Test
    void farmsAreShownWhileTheSubscriptionIsPaid() {
        String farm = farm(5000);
        assertThat(get(null, "/api/farms/" + farm).status()).isEqualTo(404);
        assertThat(get(vendor, "/api/farms/" + farm).status()).isEqualTo(200);
        assertThat(post(otherVendor, "/api/farms", Map.of("id", farm, "farmName", "Stolen", "location", "X")).status()).isEqualTo(403);
        assertThat(delete(otherVendor, "/api/farms/" + farm).status()).isEqualTo(403);

        Response requested = post(vendor, "/api/subscriptions/subscribe", Map.of("planId", "monthly", "paymentReference", "BANK-" + farm));
        assertThat(requested.status()).isEqualTo(200);
        assertThat(get(null, "/api/farms/" + farm).status()).isEqualTo(404);
        String approve = "/api/subscriptions/admin/" + requested.json().path("subscription").path("id").asString() + "/approve";
        assertThat(post(vendor, approve, Map.of()).status()).isEqualTo(403);
        assertThat(post(admin, approve, Map.of()).status()).isEqualTo(200);
        assertThat(post(admin, approve, Map.of()).status()).isEqualTo(409);
        assertThat(get(null, "/api/farms/" + farm).status()).isEqualTo(200);

        // Paying again adds to the remaining days.
        Response started = post(vendor, "/api/payment/paystack/initialize", Map.of("orderType", "farm_subscription", "planId", "monthly", "amount", 1));
        assertThat(FAKES.payments.get(started.text("reference")).get("amount").asInt()).isEqualTo(49_900);
        assertThat(get(null, "/api/payment/paystack/verify/" + started.text("reference")).text("status")).isEqualTo("SUCCESS");
        assertThat(get(null, "/api/payment/paystack/verify/" + started.text("reference")).text("status")).isEqualTo("SUCCESS");
        Response status = get(vendor, "/api/subscriptions/status/" + vendor.email());
        assertThat(status.json().path("subscription").path("daysRemaining").asInt()).isEqualTo(60);
        assertThat(get(vendor, "/api/subscriptions/history/" + vendor.id()).json().path("history").size()).isEqualTo(2);

        assertThat(post(vendor, "/api/subscriptions/cancel", Map.of("vendorId", vendor.id())).status()).isEqualTo(200);
        assertThat(get(null, "/api/farms/" + farm).status()).isEqualTo(404);
    }

    @Test
    void roomsOfAFarmAreNotBookedTwice() throws Exception {
        String farm = farm(5000);
        subscribe();
        String date = LocalDate.now().plusDays(10).toString();
        Map<String, Object> visit = Map.of("farmId", farm, "date", date, "visitorsCount", 2, "includeStay", true,
                "accommodationTitle", "Farm Lodge", "roomsBooked", 1, "totalAmount", 30000);
        assertThat(post(null, "/api/farms/bookings", visit).status()).isEqualTo(401);
        assertThat(post(vendor, "/api/farms/bookings", visit).status()).isIn(400, 403);
        Person second = person("customer");
        assertThat(atTheSameTime(() -> post(customer, "/api/farms/bookings", visit).status(),
                () -> post(second, "/api/farms/bookings", visit).status())).containsExactlyInAnyOrder(201, 409);

        JsonNode mine = get(vendor, "/api/farms/bookings/all").json().valueStream()
                .filter(b -> b.get("farmId").asString().equals(farm)).findFirst().orElseThrow();
        assertThat(mine.get("totalAmount").asInt()).isEqualTo(30000);
        JsonNode anonymous = get(null, "/api/farms/bookings/all").json().valueStream()
                .filter(b -> b.get("farmId").asString().equals(farm)).findFirst().orElseThrow();
        assertThat(anonymous.has("customerEmail")).isFalse();
        assertThat(anonymous.get("roomsBooked").asInt()).isEqualTo(1);
        String booking = "/api/farms/bookings/" + mine.get("id").asString();
        assertThat(delete(otherVendor, booking).status()).isEqualTo(403);
        assertThat(delete(vendor, booking).status()).isEqualTo(200);
    }

    @Test
    void paysAFarmVisitWithPaystack() {
        String farm = farm(5000);
        subscribe();
        Response started = post(customer, "/api/payment/paystack/initialize", Map.of("orderType", "farm_booking", "farmId", farm,
                "date", LocalDate.now().plusDays(1).toString(), "visitorsCount", 3, "totalAmount", 15000));
        assertThat(started.status()).isEqualTo(200);
        assertThat(FAKES.payments.get(started.text("reference")).get("amount").asInt()).isEqualTo(1_500_000);
        assertThat(get(null, "/api/payment/paystack/verify/" + started.text("reference")).text("orderType")).isEqualTo("farm_booking");
        assertThat(jdbc.queryForObject("SELECT status FROM farm_bookings WHERE id = ?", String.class, started.text("targetId"))).isEqualTo("confirmed");
    }

    @Test
    void reviewsBelongToTheirAuthors() {
        String farm = farm(0);
        subscribe();
        String path = "/api/farms/" + farm + "/reviews";
        assertThat(post(customer, path, Map.of("rating", 9)).status()).isEqualTo(400);
        Response review = post(customer, path, Map.of("rating", 4, "comment", "Nice", "userName", "Someone else"));
        assertThat(review.status()).isEqualTo(201);
        assertThat(get(null, path).json().get(0).get("reviewerName").asString()).isEqualTo("Test customer");
        assertThat(delete(rider, "/api/farms/reviews/" + review.text("id")).status()).isEqualTo(403);
        assertThat(delete(customer, "/api/farms/reviews/" + review.text("id")).status()).isEqualTo(200);
    }

    @Test
    void cartsUseTheCurrentPrice() {
        String product = product(vendor, 700, 5);
        assertThat(post(customer, "/api/carts/" + customer.id(), Map.of(
                "items", List.of(Map.of("id", product, "quantity", 2, "price", 1)))).status()).isLessThan(300);
        JsonNode item = get(customer, "/api/carts/" + customer.id()).json().path("items").get(0);
        assertThat(item.get("price").asInt()).isEqualTo(700);
        assertThat(item.get("quantity").asInt()).isEqualTo(2);
    }

    @Test
    void showsAnalyticsAndRolesToAdministrators() {
        product(vendor, 700, 5);
        farm(100);
        JsonNode analytics = get(admin, "/api/auth/admin/analytics").json();
        assertThat(analytics.path("overview").path("totalUsers").asInt()).isPositive();
        assertThat(analytics.path("overview").path("totalFarms").asInt()).isPositive();
        assertThat(analytics.path("roleCounts").path("admin").asInt()).isPositive();
        assertThat(get(admin, "/api/auth/roles-permissions").status()).isEqualTo(200);
        assertThat(get(admin, "/api/payouts/admin/summary").status()).isEqualTo(200);
        assertThat(put(admin, "/api/payouts/settings", Map.of("defaultRate", 101)).status()).isEqualTo(400);
    }

    @Test
    void explainsWrongRequests() {
        assertThat(send(customer, "POST", "/api/orders", "{broken").status()).isEqualTo(400);
        assertThat(get(customer, "/api/unknown").status()).isEqualTo(404);
        assertThat(send(customer, "PATCH", "/api/orders", "{}").status()).isEqualTo(405);
        assertThat(send(customer, "POST", "/api/orders", "\"" + "x".repeat(11 * 1024 * 1024) + "\"").status()).isEqualTo(413);
    }

    private Person person(String role) {
        String email = role + NUMBER.incrementAndGet() + "@example.test";
        Response registered = post(null, "/api/auth/register", Map.of("email", email, "password", "secret123",
                "displayName", "Test " + role, "role", role, "phone", "+234 801 234 5678"));
        assertThat(registered.status()).as(registered.toString()).isEqualTo(201);
        JsonNode user = registered.json().get("user");
        return new Person(user.path("id").asString(user.path("uid").asString("")), email, registered.text("token"));
    }

    private String product(Person owner, int price, int stock) {
        Response created = post(owner, "/api/products", Map.of("name", "Yam", "price", price, "category", "Roots", "stockQuantity", stock));
        assertThat(created.status()).as(created.toString()).isEqualTo(201);
        return created.text("id");
    }

    private int stock(String product) {
        return jdbc.queryForObject("SELECT stock_quantity FROM products WHERE id = ?", Integer.class, product);
    }

    private static Map<String, Object> order(String product, int quantity, int total, String method) {
        return Map.of("items", List.of(Map.of("id", product, "quantity", quantity)), "total", total,
                "address", "1 Marina, Lagos", "paymentMethod", method, "customerPhone", "+2348012345678");
    }

    private String farm(int price) {
        Response created = post(vendor, "/api/farms", Map.of("farmName", "Farm " + NUMBER.incrementAndGet(), "location", "Ibadan",
                "costPerPerson", price, "accommodations", List.of(Map.of("title", "Farm Lodge", "price", "₦20,000 / night", "roomQuantity", "1"))));
        assertThat(created.status()).as(created.toString()).isEqualTo(201);
        return created.text("id");
    }

    private void subscribe() {
        String reference = post(vendor, "/api/payment/paystack/initialize", Map.of("orderType", "farm_subscription", "planId", "monthly")).text("reference");
        assertThat(get(null, "/api/payment/paystack/verify/" + reference).text("status")).isEqualTo("SUCCESS");
    }

    private static String sign(String body) throws Exception {
        var mac = Mac.getInstance("HmacSHA512");
        mac.init(new SecretKeySpec(PAYSTACK_KEY.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
        return HexFormat.of().formatHex(mac.doFinal(body.getBytes(StandardCharsets.UTF_8)));
    }

    private int webhook(String body, String signature) {
        return send(null, "POST", "/api/payment/paystack/webhook", body, "x-paystack-signature", signature).status();
    }

    private static List<Integer> atTheSameTime(Callable<Integer> first, Callable<Integer> second) throws Exception {
        try (var pool = Executors.newFixedThreadPool(2)) {
            var a = pool.submit(first);
            var b = pool.submit(second);
            return List.of(a.get(), b.get());
        }
    }

    private Response get(Person person, String path) {
        return send(person, "GET", path, null);
    }

    private Response delete(Person person, String path) {
        return send(person, "DELETE", path, null);
    }

    private Response post(Person person, String path, Object body) {
        return send(person, "POST", path, FakeServices.MAPPER.writeValueAsString(body));
    }

    private Response put(Person person, String path, Object body) {
        return send(person, "PUT", path, FakeServices.MAPPER.writeValueAsString(body));
    }

    private Response send(Person person, String method, String path, String body, String... headers) {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
                .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body))
                .header("Content-Type", "application/json");
        if (person != null) {
            request.header("Authorization", "Bearer " + person.token());
        }
        if (headers.length > 0) {
            request.headers(headers);
        }
        try (var client = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build()) {
            HttpResponse<String> response = client.send(request.build(), HttpResponse.BodyHandlers.ofString());
            String text = response.body();
            return new Response(response.statusCode(), FakeServices.MAPPER.readTree(text.isEmpty() ? "{}" : text));
        } catch (Exception e) {
            throw new IllegalStateException(method + " " + path, e);
        }
    }
}
