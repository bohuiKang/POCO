package com.poco.core.onboarding.api.response;

import com.poco.core.onboarding.domain.model.UserConsent;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class UserConsentResponse {
    private String consentType;
    private boolean agreed;
    private LocalDateTime agreedAt;

    public static UserConsentResponse from(UserConsent userConsent) {
        return UserConsentResponse.builder()
                .consentType(userConsent.getConsentType())
                .agreed(userConsent.isAgreed())
                .agreedAt(userConsent.getAgreedAt())
                .build();
    }
}
