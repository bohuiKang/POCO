package com.poco.core.auth.api.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class SessionStatusResponse {
    private String sessionId;
    private Long userId;
    private String status;
    private LocalDateTime expiresAt;
}
