package com.poco.core.onboarding.api.response;

import com.poco.core.auth.domain.model.User;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class OnboardingStatusResponse {
    private Long userId;
    private User.OnboardingStatus onboardingStatus;
    private boolean certificateIssued;
    private boolean mydataConnected;
    private boolean initialBudgetConfigured;

    public static OnboardingStatusResponse of(User user, boolean certificateIssued, boolean mydataConnected, boolean initialBudgetConfigured) {
        return OnboardingStatusResponse.builder()
                .userId(user.getId())
                .onboardingStatus(user.getOnboardingStatus())
                .certificateIssued(certificateIssued)
                .mydataConnected(mydataConnected)
                .initialBudgetConfigured(initialBudgetConfigured)
                .build();
    }
}
