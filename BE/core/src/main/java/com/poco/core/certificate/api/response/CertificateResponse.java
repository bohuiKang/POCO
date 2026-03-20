package com.poco.core.certificate.api.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CertificateResponse {
    private Long certificateId;
    private String certificateStatus;
    private LocalDateTime issuedAt;
    private LocalDateTime lastAuthenticatedAt;
    private String accessToken;
    private String refreshToken;
    private String verificationToken;
}
