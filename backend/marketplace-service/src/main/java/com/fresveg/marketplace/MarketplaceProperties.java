package com.fresveg.marketplace;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("marketplace")
public record MarketplaceProperties(
        @NotBlank String siteUrl,
        @Valid @NotNull Oidc oidc,
        @Valid @NotNull Keycloak keycloak,
        @Valid @NotNull Verification verification,
        @Valid @NotNull Paystack paystack) {

    public record Oidc(@NotBlank String issuerUri, @NotBlank String jwkSetUri, @NotBlank String audience) {}

    public record Keycloak(@NotBlank String url, @NotBlank String realm, @NotBlank String clientId,
            @NotBlank String adminUsername, @NotBlank String adminPassword) {}

    public record Verification(@NotBlank String secret, String emailWebhookUrl, String smsWebhookUrl, boolean showCodes) {}

    public record Paystack(@NotBlank String url, String secretKey) {}
}
