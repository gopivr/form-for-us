package com.fresveg.gateway.infrastructure.ratelimit;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.InetSocketAddress;
import java.time.Clock;
import org.junit.jupiter.api.Test;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;

class InMemoryGatewayRateLimiterTest {
    @Test
    void countsPerClientBehindTrustedProxies() {
        var limiter = new InMemoryGatewayRateLimiter(Clock.systemUTC(), 1, 2);
        assertThat(allow(limiter, "203.0.113.1, 198.51.100.7")).isTrue();
        assertThat(allow(limiter, "203.0.113.2, 198.51.100.7")).isTrue();
        assertThat(allow(limiter, "made-up, 203.0.113.1, 198.51.100.8")).isFalse();
    }

    @Test
    void ignoresTheHeaderWithoutTrustedProxies() {
        var limiter = new InMemoryGatewayRateLimiter(Clock.systemUTC(), 1, 0);
        assertThat(allow(limiter, "203.0.113.1")).isTrue();
        assertThat(allow(limiter, "203.0.113.2")).isFalse();
    }

    private static boolean allow(InMemoryGatewayRateLimiter limiter, String forwardedFor) {
        return limiter.allow(MockServerWebExchange.from(MockServerHttpRequest.get("/")
                .header("X-Forwarded-For", forwardedFor)
                .remoteAddress(new InetSocketAddress("192.0.2.1", 1234)))).block();
    }
}
