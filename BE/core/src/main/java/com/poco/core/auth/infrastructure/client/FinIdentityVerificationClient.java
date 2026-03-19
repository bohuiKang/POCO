package com.poco.core.auth.infrastructure.client;

import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class FinIdentityVerificationClient {

    private final RestTemplate restTemplate;

    @Value("${fin.api.url}")
    private String finApiUrl;

    public void requestIdentityVerification(String name, String phoneNumber) {
        String url = finApiUrl + "/api/v1/identity-verifications";
        Map<String, String> request = Map.of(
                "name", name,
                "phoneNumber", phoneNumber
        );

        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.postForEntity(url, request, (Class<Map<String, Object>>) (Class<?>) Map.class);
            if (!response.getStatusCode().is2xxSuccessful()) {
                throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 본인확인 요청 실패");
            }
        } catch (Exception e) {
            log.error("FinIdentityVerificationClient.requestIdentityVerification failed: {}", e.getMessage());
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 통신 중 오류가 발생했습니다.");
        }
    }

    public void verifyIdentityVerification(String name, String phoneNumber, String verificationCode) {
        String url = finApiUrl + "/api/v1/identity-verifications/verifications";
        Map<String, String> request = Map.of(
                "name", name,
                "phoneNumber", phoneNumber,
                "verificationCode", verificationCode
        );

        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.postForEntity(url, request, (Class<Map<String, Object>>) (Class<?>) Map.class);
            if (!response.getStatusCode().is2xxSuccessful()) {
                throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 본인확인 검증 실패");
            }
        } catch (Exception e) {
            log.error("FinIdentityVerificationClient.verifyIdentityVerification failed: {}", e.getMessage());
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증번호가 일치하지 않거나 금융망 통신 중 오류가 발생했습니다.");
        }
    }
}
