package com.fresveg.marketplace.security;

import com.fresveg.common.http.ServletCorrelationFilter;
import com.fresveg.marketplace.MarketplaceProperties;
import jakarta.servlet.DispatcherType;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.http.HttpMethod;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.json.JsonMapper;

/**
 * Everything needs a valid Keycloak access token except the addresses listed here.
 * Who may do what is decided in the controllers and services, from the role in the database.
 */
@Configuration(proxyBeanMethods = false)
public class SecurityConfiguration {
    private static final long MAX_BODY_BYTES = 10 * 1024 * 1024; // photos are sent as text inside the JSON

    @Bean
    SecurityFilterChain api(HttpSecurity http, JsonMapper mapper) throws Exception {
        AuthenticationEntryPoint unauthenticated = (request, response, error) ->
                write(response, mapper, 401, "Please sign in to continue.");
        AccessDeniedHandler denied = (request, response, error) ->
                write(response, mapper, 403, "You do not have permission to do this.");
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .requestCache(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(errors -> errors.authenticationEntryPoint(unauthenticated).accessDeniedHandler(denied))
                .oauth2ResourceServer(oauth -> oauth.jwt(jwt -> { })
                        .authenticationEntryPoint(unauthenticated).accessDeniedHandler(denied))
                .authorizeHttpRequests(requests -> requests
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers(HttpMethod.GET, "/actuator/health/**", "/api/health").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/auth/register", "/api/auth/login", "/api/auth/refresh",
                                "/api/auth/forgot-password", "/api/auth/reset-password").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/auth/public-shops", "/api/products/**", "/api/farms/**",
                                "/api/subscriptions/plans", "/api/payment/paystack/verify/*").permitAll()
                        // Signed by Paystack instead.
                        .requestMatchers(HttpMethod.POST, "/api/payment/paystack/webhook").permitAll()
                        .requestMatchers("/api/**").authenticated()
                        .anyRequest().denyAll())
                .build();
    }

    @Bean
    JwtDecoder jwtDecoder(MarketplaceProperties properties) {
        var requests = new SimpleClientHttpRequestFactory();
        requests.setConnectTimeout(Duration.ofSeconds(5));
        requests.setReadTimeout(Duration.ofSeconds(5));
        var decoder = NimbusJwtDecoder.withJwkSetUri(properties.oidc().jwkSetUri())
                .jwsAlgorithm(SignatureAlgorithm.RS256).restOperations(new RestTemplate(requests)).build();
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                JwtValidators.createDefaultWithIssuer(properties.oidc().issuerUri()), accessTokenOfWebApp(properties)));
        return decoder;
    }

    /** Rejects ID tokens, and tokens that were issued to another application. */
    private static OAuth2TokenValidator<Jwt> accessTokenOfWebApp(MarketplaceProperties properties) {
        return token -> {
            boolean valid = token.getExpiresAt() != null
                    && token.getSubject() != null && !token.getSubject().isBlank()
                    && "Bearer".equals(token.getClaimAsString("typ"))
                    && properties.keycloak().clientId().equals(token.getClaimAsString("azp"))
                    && token.getAudience() != null && token.getAudience().contains(properties.oidc().audience());
            return valid ? OAuth2TokenValidatorResult.success()
                    : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token", "Not an access token for this API", null));
        };
    }

    @Bean
    FilterRegistrationBean<ServletCorrelationFilter> correlationFilter() {
        var registration = new FilterRegistrationBean<>(new ServletCorrelationFilter());
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE);
        return registration;
    }

    @Bean
    FilterRegistrationBean<OncePerRequestFilter> bodySizeFilter(JsonMapper mapper) {
        var registration = new FilterRegistrationBean<OncePerRequestFilter>(new OncePerRequestFilter() {
            @Override
            protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
                    throws ServletException, IOException {
                if (request.getContentLengthLong() > MAX_BODY_BYTES) {
                    write(response, mapper, 413, "The photos are too large. Use smaller ones, 10 MB in total.");
                } else if (request.getContentLengthLong() < 0 && request.getHeader("Transfer-Encoding") != null) {
                    write(response, mapper, 411, "The request has no Content-Length.");
                } else {
                    chain.doFilter(request, response);
                }
            }
        });
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE + 1);
        return registration;
    }

    private static void write(HttpServletResponse response, JsonMapper mapper, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getOutputStream().write(mapper.writeValueAsBytes(Map.of("error", message)));
    }
}
