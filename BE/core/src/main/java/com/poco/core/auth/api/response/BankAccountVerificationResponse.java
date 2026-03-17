package com.poco.core.auth.api.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class BankAccountVerificationResponse {
    private Long bankAccountVerificationId;
    private String verificationStatus;
    private LocalDateTime requestedAt;
    private LocalDateTime expiresAt;
}
