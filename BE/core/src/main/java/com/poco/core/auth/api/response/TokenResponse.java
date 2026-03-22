package com.poco.core.auth.api.response;

import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * 토큰 발급 API 응답 DTO
 * accessToken 과 refreshToken 을 반환합니다.
 */
@Data
@AllArgsConstructor
public class TokenResponse {
    private String accessToken;
    private String refreshToken;
}
