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

    public static UserSummaryResponse fromEntity(User user) {
        return UserSummaryResponse.builder()
                .userId(user.getId())
                .name(user.getName())
                .phoneNumber(user.getPhoneNumber())
                .onboardingStatus(user.getOnboardingStatus())
                .bankUserId(user.getBankUserId())
                .build();
    }
}
