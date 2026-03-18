package com.poco.core.onboarding.api.response;

import com.poco.core.auth.api.response.UserSummaryResponse;
import com.poco.core.auth.api.common.OnboardingStatus;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class OnboardingStatusResponse {
    private Long userId;
    private OnboardingStatus onboardingStatus;
    private boolean certificateIssued;
    private boolean mydataConnected;
    private boolean initialBudgetConfigured;

    public static OnboardingStatusResponse of(UserSummaryResponse user, boolean certificateIssued, boolean mydataConnected, boolean initialBudgetConfigured) {
        return OnboardingStatusResponse.builder()
                .userId(user.getUserId())
                .onboardingStatus(user.getOnboardingStatus())
                .certificateIssued(certificateIssued)
                .mydataConnected(mydataConnected)
                .initialBudgetConfigured(initialBudgetConfigured)
                .build();
    }
}
