package com.fresveg.gateway.infrastructure.ratelimit;

import static org.assertj.core.api.Assertions.assertThat;

import com.fresveg.gateway.infrastructure.security.OriginSecret;
import java.net.InetSocketAddress;
import java.time.Clock;
import org.junit.jupiter.api.Test;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;

class InMemoryGatewayRateLimiterTest {
    @Test
    void countsPerVisitorBehindCloudFront() {
        var limiter = limiter("secret");
        assertThat(allow(limiter, "203.0.113.1", "secret")).isTrue();
        assertThat(allow(limiter, "203.0.113.2", "secret")).isTrue();
        assertThat(allow(limiter, "203.0.113.1", "secret")).isFalse();
    }

    @Test
    void doesNotBelieveAnAddressFromElsewhere() {
        var withSecret = limiter("secret");
        assertThat(allow(withSecret, "203.0.113.1", "wrong")).isTrue();
        assertThat(allow(withSecret, "203.0.113.2", "wrong")).isFalse();

        var withoutSecret = limiter("");
        assertThat(allow(withoutSecret, "203.0.113.1", "")).isTrue();
        assertThat(allow(withoutSecret, "203.0.113.2", "")).isFalse();
    }

    private static InMemoryGatewayRateLimiter limiter(String secret) {
        return new InMemoryGatewayRateLimiter(Clock.systemUTC(), 1, new OriginSecret(secret));
    }

    private static boolean allow(InMemoryGatewayRateLimiter limiter, String viewer, String secret) {
        return limiter.allow(MockServerWebExchange.from(MockServerHttpRequest.get("/")
                .header("X-Viewer-Address", viewer)
                .header(OriginSecret.HEADER, secret)
                .remoteAddress(new InetSocketAddress("192.0.2.1", 1234)))).block();
    }
}
