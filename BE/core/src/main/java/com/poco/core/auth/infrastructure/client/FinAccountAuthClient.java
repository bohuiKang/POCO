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
public class FinAccountAuthClient {

    private final RestTemplate restTemplate;

    @Value("${fin.api.url}")
    private String finApiUrl;

    public Map<String, Object> requestAccountAuth(Long userId, String accountNo, String authText) {
        String url = finApiUrl + "/api/v1/account-auths";
        Map<String, Object> request = Map.of(
                "userId", userId,
                "accountNo", accountNo,
                "authText", authText
        );

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return (Map<String, Object>) response.getBody().get("data");
            }
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 1원 인증 요청 실패");
        } catch (Exception e) {
            log.error("FinAccountAuthClient.requestAccountAuth failed: {}", e.getMessage());
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 통신 중 오류가 발생했습니다.");
        }
    }

    public Map<String, Object> verifyAccountAuth(Long accountAuthId, String authText, String authCode) {
        String url = finApiUrl + "/api/v1/account-auths/verifications";
        Map<String, Object> request = Map.of(
                "accountAuthId", accountAuthId,
                "authText", authText,
                "authCode", authCode
        );

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return (Map<String, Object>) response.getBody().get("data");
            }
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 1원 인증 검증 실패");
        } catch (Exception e) {
            log.error("FinAccountAuthClient.verifyAccountAuth failed: {}", e.getMessage());
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 통신 중 오류가 발생했습니다.");
        }
    }
}
