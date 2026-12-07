package com.along.library.configuration;

import com.along.library.exception.ErrorCode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;

import javax.crypto.spec.SecretKeySpec;

import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@Slf4j
public class SecurityConfig {

    private final String[] PUBLIC_ENDPOINTS = {
            // Cho phép WebSocket handshake
            "/ws/**",

            "/api/auth/**",
            "/api/blogs/**",
            "/api/books/**",
            "/api/categories/**",
            "/uploads/**",
            "/api/promotions/**",
            "/api/wishlist/**",
            "/api/bookcopys/**",
            "/api/offline-users/**",
            "/api/cart/**",
            "/api/borrow/**",
            "/api/settings/latest",
            "/api/notifications/**",
            "/api/category-parent/**",
            "/api/supports/my",
            "/api/supports/my/**",
            "/api/supports/create",
            "/api/reviews/book/**",
            "/api/librarian/stats/**",

            // View ALL reviews (public)
            "/api/reviews/books/{bookId}/reviews",

            "/api/payments/vnpay/return",
            "/api/payments/vnpay/return/json",
            "/api/payments/vnpay/ipn",

            // Swagger
            "/v3/api-docs",
            "/v3/api-docs/**",
            "/v3/api-docs.yaml",
            "/swagger-ui.html",
            "/swagger-ui/**",
    };


    private final String[] AUTH_REVIEW_ENDPOINTS = {
            "/api/reviews/create",
            "/api/reviews/update",
            "/api/reviews/my/**",
            "/api/reviews/can-review",
            "/api/review-report/**"
    };

    private final String[] READER_ENDPOINTS = {
            "/api/payments/vnpay/create",
            "/api/payments/{paymentId}",
            "/api/payments/order/{orderId}",
            "/api/payments/vnpay/query/**"
    };

    private final String[] LIBRARIAN_ENDPOINTS = {
            "/api/offline/borrow/**",
            "/api/librarian/**",
            "/api/librarian/reviews/**",
    };

    private final String[] ADMIN_ENDPOINTS = {
            "/api/accounts/**",
            "/api/settings",
    };

    private final String[] LIBRARIAN_ADMIN_ENDPOINTS = {
            "/api/supports",
            "/api/supports/**",
            "/api/supports/stats",
            "/api/payments/**",
    };

    private final String[] READER_LIBRARIAN_ADMIN_ENDPOINTS = {
            "/api/my-info/**",
            "/api/avatars/**",
            "/api/payments/my",
    };

    @Value("${jwt.signerKey}")
    private String signerKey;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity httpSecurity) throws Exception {
        httpSecurity
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(request -> {

                    request.requestMatchers(PUBLIC_ENDPOINTS).permitAll();
                    request.requestMatchers(AUTH_REVIEW_ENDPOINTS).authenticated();
                    request.requestMatchers(READER_LIBRARIAN_ADMIN_ENDPOINTS).hasAnyRole("READER", "LIBRARIAN", "ADMIN");
                    request.requestMatchers(READER_ENDPOINTS).hasRole("READER");
                    request.requestMatchers(LIBRARIAN_ADMIN_ENDPOINTS).hasAnyRole("LIBRARIAN", "ADMIN");
                    request.requestMatchers(LIBRARIAN_ENDPOINTS).hasRole("LIBRARIAN");
                    request.requestMatchers(ADMIN_ENDPOINTS).hasRole("ADMIN");
                    request.anyRequest().authenticated();
                })
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwtConfigurer -> jwtConfigurer
                                .decoder(jwtDecoder())
                                .jwtAuthenticationConverter(jwtAuthenticationConverter()))
                        .authenticationEntryPoint(customAuthenticationEntryPoint())
                        .accessDeniedHandler(customAccessDeniedHandler()));

        return httpSecurity.build();
    }


    @Bean
    public AuthenticationEntryPoint customAuthenticationEntryPoint() {
        return (request, response, authException) -> {
            writeErrorResponse(response,
                    ErrorCode.UNAUTHENTICATED.getCode(),
                    ErrorCode.UNAUTHENTICATED.getMessage(),
                    HttpServletResponse.SC_UNAUTHORIZED);
        };
    }

    @Bean
    public AccessDeniedHandler customAccessDeniedHandler() {
        return (request, response, accessDeniedException) -> {
            writeErrorResponse(response,
                    ErrorCode.UNAUTHORIZED.getCode(),
                    ErrorCode.UNAUTHORIZED.getMessage(),
                    HttpServletResponse.SC_FORBIDDEN);
        };
    }

    private void writeErrorResponse(HttpServletResponse response, int code, String message, int status)
            throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        Map<String, Object> body = new HashMap<>();
        body.put("code", code);
        body.put("message", message);
        new ObjectMapper().writeValue(response.getOutputStream(), body);
    }

    @Bean
    JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter jwtGrantedAuthoritiesConverter = new JwtGrantedAuthoritiesConverter();
        jwtGrantedAuthoritiesConverter.setAuthorityPrefix("");
        jwtGrantedAuthoritiesConverter.setAuthoritiesClaimName("scope");
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwtGrantedAuthoritiesConverter);
        return converter;
    }

    @Bean
    JwtDecoder jwtDecoder() {
        SecretKeySpec secretKeySpec = new SecretKeySpec(signerKey.getBytes(), "HS512");
        return NimbusJwtDecoder.withSecretKey(secretKeySpec)
                .macAlgorithm(MacAlgorithm.HS512)
                .build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(
                Arrays.asList(
                        "http://localhost:3000",
                        "http://apollolib.io.vn",
                        "http://139.180.153.107"
                )
        );
        configuration.addAllowedHeader("*");
        configuration.addAllowedMethod("*");
        configuration.setAllowCredentials(true);
        configuration.addExposedHeader("Authorization");
        configuration.addExposedHeader("Content-Type");
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }
}
