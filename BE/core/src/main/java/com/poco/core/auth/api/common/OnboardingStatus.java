package com.poco.core.auth.api.common;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum OnboardingStatus {
    PENDING("대기 중"),
    CERTIFICATE_ISSUED("인증서 발급 완료"),
    MY_DATA_CONNECTED("마이데이터 연동 완료"),
    SALARY_SET("급여 정보 설정 완료"),
    BUDGET_PROPOSED("예산안 제안 완료"),
    COMPLETED("온보딩 완료");

    private final String description;
}
