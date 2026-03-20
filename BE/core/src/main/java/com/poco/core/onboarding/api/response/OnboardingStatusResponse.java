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
    private boolean myDataConnected;
    private boolean budgetInitialized;

    public static OnboardingStatusResponse of(UserSummaryResponse user, boolean certificateIssued, boolean myDataConnected, boolean budgetInitialized) {
        return OnboardingStatusResponse.builder()
                .userId(user.getUserId())
                .onboardingStatus(user.getOnboardingStatus())
                .certificateIssued(certificateIssued)
                .myDataConnected(myDataConnected)
                .budgetInitialized(budgetInitialized)
                .build();
    }
}
