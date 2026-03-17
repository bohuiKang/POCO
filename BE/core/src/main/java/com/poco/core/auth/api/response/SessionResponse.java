package com.poco.core.auth.api.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class SessionResponse {
    private String sessionId;
    private String accessToken;
    private String refreshToken;
    private LocalDateTime expiresAt;
    private boolean trustedBrowserRegistered;
    private String browserToken;
}
