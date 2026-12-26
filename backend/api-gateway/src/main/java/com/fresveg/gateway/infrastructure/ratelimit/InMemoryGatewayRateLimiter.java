package com.fresveg.gateway.infrastructure.ratelimit;

import java.time.Clock;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
public class InMemoryGatewayRateLimiter implements GatewayRateLimiter {
    private final Clock clock;
    private final int requestsPerMinute;
    private final int trustedProxies;
    private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();
    private final AtomicLong currentMinute = new AtomicLong();

    @Autowired
    public InMemoryGatewayRateLimiter(@Value("${gateway.rate-limit.requests-per-minute:600}") int requestsPerMinute,
            @Value("${gateway.rate-limit.trusted-proxies:0}") int trustedProxies) {
        this(Clock.systemUTC(), requestsPerMinute, trustedProxies);
    }

    public InMemoryGatewayRateLimiter(Clock clock, int requestsPerMinute, int trustedProxies) {
        this.clock = clock;
        this.requestsPerMinute = Math.max(1, requestsPerMinute);
        this.trustedProxies = trustedProxies;
    }

    @Override
    public Mono<Boolean> allow(ServerWebExchange exchange) {
        String key = clientAddress(exchange);
        long minute = clock.instant().getEpochSecond() / 60;
        if (currentMinute.getAndSet(minute) != minute) {
            buckets.values().removeIf(bucket -> bucket.minute != minute);
        }
        Bucket bucket = buckets.compute(key, (ignored, existing) -> {
            if (existing == null || existing.minute != minute) {
                return new Bucket(minute, new AtomicInteger(0));
            }
            return existing;
        });
        return Mono.just(bucket.count.incrementAndGet() <= requestsPerMinute);
    }

    /** Each trusted proxy appends the address it was called from, so only the last entries can be believed. */
    private String clientAddress(ServerWebExchange exchange) {
        if (trustedProxies > 0) {
            List<String> forwarded = exchange.getRequest().getHeaders().getValuesAsList("X-Forwarded-For");
            if (forwarded.size() >= trustedProxies) {
                return forwarded.get(forwarded.size() - trustedProxies).strip();
            }
        }
        var remote = exchange.getRequest().getRemoteAddress();
        return remote == null ? "unknown" : remote.getAddress().getHostAddress();
    }

    private record Bucket(long minute, AtomicInteger count) {
    }
}
