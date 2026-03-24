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
    private Long identityVerificationId;
    private String name;
    private String phoneNumber;
    private Long salaryAmount;
    private Integer salaryDay;

    public static OnboardingStatusResponse of(UserSummaryResponse user, boolean certificateIssued, boolean myDataConnected, boolean budgetInitialized) {
        OnboardingStatus status = user.getOnboardingStatus();
        
        // 실시간 체크 결과인 certificateIssued가 true이면 PENDING 상태를 보정함
        if (certificateIssued && status == OnboardingStatus.PENDING) {
            status = OnboardingStatus.CERTIFICATE_ISSUED;
        }

        return OnboardingStatusResponse.builder()
                .userId(user.getUserId())
                .onboardingStatus(status)
                .certificateIssued(certificateIssued)
                .myDataConnected(myDataConnected)
                .budgetInitialized(budgetInitialized)
                .identityVerificationId(user.getIdentityVerificationId())
                .name(user.getName())
                .phoneNumber(user.getPhoneNumber())
                .salaryAmount(user.getSalaryAmount())
                .salaryDay(user.getSalaryDay())
                .build();
    }
}
