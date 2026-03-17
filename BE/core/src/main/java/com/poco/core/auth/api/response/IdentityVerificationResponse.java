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
    private String nextAction; // CERTIFICATE_ISSUE, PIN_LOGIN, PIN_ONLY_LOGIN
}
