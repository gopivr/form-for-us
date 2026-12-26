package com.fresveg.gateway.infrastructure.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;

/** Tells whether a request came through CloudFront, which is the only one to know the secret. */
@Component
public class OriginSecret {
    public static final String HEADER = "X-Origin-Secret";
    private static final String VIEWER_ADDRESS = "X-Viewer-Address";

    private final byte[] secret;

    public OriginSecret(@Value("${gateway.origin-secret:}") String secret) {
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
    }

    public boolean accepts(ServerWebExchange exchange) {
        if (secret.length == 0) {
            return true;
        }
        String received = exchange.getRequest().getHeaders().getFirst(HEADER);
        return received != null && MessageDigest.isEqual(secret, received.getBytes(StandardCharsets.UTF_8));
    }

    /** Only believes the header of an accepted request; without a secret anyone could have sent it. */
    public String clientAddress(ServerWebExchange exchange) {
        String viewer = exchange.getRequest().getHeaders().getFirst(VIEWER_ADDRESS);
        if (secret.length > 0 && viewer != null && accepts(exchange)) {
            return viewer;
        }
        var remote = exchange.getRequest().getRemoteAddress();
        return remote == null ? "unknown" : remote.getAddress().getHostAddress();
    }
}
