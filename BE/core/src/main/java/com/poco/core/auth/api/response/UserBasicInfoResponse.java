package com.poco.core.auth.api.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserBasicInfoResponse {
    private Long userId;
    private String name;
    private String phoneNumber;
    private Long salaryAmount;
    private Integer salaryDay;
    private String onboardingStatus;
}
