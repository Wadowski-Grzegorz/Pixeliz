package com.example.backend.service;

import org.springframework.stereotype.Service;

import com.example.backend.config.CookieProperties;

import org.springframework.http.ResponseCookie;

@Service
public class CookieFactory {
    
    private final CookieProperties cookieProperties;

    public CookieFactory(CookieProperties cookieProperties) {
        this.cookieProperties = cookieProperties;
    }

    public ResponseCookie createAccessTokenCookie(String token) {
        return ResponseCookie.from(cookieProperties.name(), token)
                .httpOnly(cookieProperties.httpOnly())
                .secure(cookieProperties.secure())
                .path(cookieProperties.path())
                .maxAge(cookieProperties.maxAge())
                .sameSite(cookieProperties.sameSite())
                .build();
    }

    public ResponseCookie deleteAccessTokenCookie() {
        return ResponseCookie.from(cookieProperties.name(), "")
                .httpOnly(cookieProperties.httpOnly())
                .secure(cookieProperties.secure())
                .path(cookieProperties.path())
                .maxAge(0)
                .sameSite(cookieProperties.sameSite())
                .build();
    }
}
