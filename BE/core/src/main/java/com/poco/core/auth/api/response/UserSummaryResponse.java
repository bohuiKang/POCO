package com.poco.core.auth.api.response;

import com.poco.core.auth.api.common.OnboardingStatus;
import com.poco.core.auth.domain.model.User;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserSummaryResponse {
    private Long userId;
    private String name;
    private String phoneNumber;
    private OnboardingStatus onboardingStatus;
    private Long bankUserId;
    private Long identityVerificationId;
    private Long salaryAmount;
    private Integer salaryDay;

    public Long getIdentityVerificationId() {
        return identityVerificationId;
    }

    // Manual getters added as per instruction
    public Long getUserId() {
        return userId;
    }

    public String getName() {
        return name;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public OnboardingStatus getOnboardingStatus() {
        return onboardingStatus;
    }

    public Long getBankUserId() {
        return bankUserId;
    }

    public Long getSalaryAmount() {
        return salaryAmount;
    }

    public Integer getSalaryDay() {
        return salaryDay;
    }

    public static UserSummaryResponse fromEntity(User user) {
        return UserSummaryResponse.builder()
                .userId(user.getUserId())
                .name(user.getName())
                .phoneNumber(user.getPhoneNumber())
                .onboardingStatus(user.getOnboardingStatus())
                .bankUserId(user.getBankUserId())
                .identityVerificationId(user.getIdentityVerificationId())
                .salaryAmount(user.getSalaryAmount())
                .salaryDay(user.getSalaryDay())
                .build();
    }
}
