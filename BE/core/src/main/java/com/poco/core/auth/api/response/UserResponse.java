package com.poco.core.auth.api.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserResponse {
    private Long userId;
    private String name;
    private String phoneNumber;
    private String onboardingStatus;
    private String accessToken;
    private String refreshToken;
}
