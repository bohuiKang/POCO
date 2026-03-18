package com.poco.core.auth.api.common;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum OnboardingStatus {
    PENDING("대기 중"),
    CERTIFICATE_ISSUED("인증서 발급 완료"),
    MYDATA_CONNECTED("마이데이터 연동 완료"),
    COMPLETED("온보딩 완료");

    private final String description;
}
