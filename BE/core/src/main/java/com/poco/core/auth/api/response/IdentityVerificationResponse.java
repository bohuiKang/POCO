package com.poco.core.auth.api.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class IdentityVerificationResponse {
    private Long identityVerificationId;
    private String verificationStatus;
    private boolean userExists;
    private boolean trustedBrowser;
    private String nextAction; // JOIN, LOGIN, MFA_REQUIRED
    private String accessToken;
    private String refreshToken;
    private String onboardingStatus;
    private String browserToken;
}
