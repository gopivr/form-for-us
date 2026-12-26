package com.fresveg.marketplace.security;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Set;
import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.security.oauth2.server.resource.web.DefaultBearerTokenResolver;
import org.springframework.stereotype.Component;

/** Lets people sign in again, or pay, while their browser still sends an expired token. */
@Component
public class PublicLoginTokenResolver implements BearerTokenResolver {
    private static final Set<String> IGNORE_TOKEN = Set.of("/api/health", "/api/auth/register", "/api/auth/login",
            "/api/auth/refresh", "/api/auth/forgot-password", "/api/auth/reset-password", "/api/payment/paystack/webhook");
    private final BearerTokenResolver standard = new DefaultBearerTokenResolver();

    @Override
    public String resolve(HttpServletRequest request) {
        return IGNORE_TOKEN.contains(request.getRequestURI()) ? null : standard.resolve(request);
    }
}
