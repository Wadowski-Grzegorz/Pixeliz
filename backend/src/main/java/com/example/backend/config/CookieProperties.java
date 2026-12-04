package com.example.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties (prefix = "app.security.cookie.access-token")
public record CookieProperties(
    String name,
    int maxAge,
    String path,
    boolean secure,
    boolean httpOnly,
    String sameSite
) {}
