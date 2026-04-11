package com.poco.core.auth.infrastructure.client;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import java.util.Map;
import java.util.Set;

@Slf4j
@Component
@RequiredArgsConstructor
public class FinAccountAuthClient {

    private final RestTemplate restTemplate;

    @Value("${fin.api.url}")
    private String finApiUrl;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final Set<String> ALLOWED_ERROR_MESSAGES = Set.of(
            "존재하지 않는 계좌입니다.",
            "계좌 잔액이 부족합니다.",
            "1원 인증 유효 시간이 만료되었습니다.",
            "인증코드가 일치하지 않습니다.",
            "기업 식별 문구가 일치하지 않습니다."
    );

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
        } catch (HttpStatusCodeException e) {
            handleHttpStatusCodeException(e);
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 통신 중 오류가 발생했습니다.");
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
        } catch (HttpStatusCodeException e) {
            handleHttpStatusCodeException(e);
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 통신 중 오류가 발생했습니다.");
        } catch (Exception e) {
            log.error("FinAccountAuthClient.verifyAccountAuth failed: {}", e.getMessage());
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 통신 중 오류가 발생했습니다.");
        }
    }

    private void handleHttpStatusCodeException(HttpStatusCodeException e) {
        log.error("FinAccountAuthClient error response: {} - {}", e.getStatusCode(), e.getResponseBodyAsString());
        try {
            Map<String, Object> body = objectMapper.readValue(e.getResponseBodyAsString(), Map.class);
            String bankMessage = (String) body.get("message");
            if (ALLOWED_ERROR_MESSAGES.contains(bankMessage)) {
                throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, bankMessage);
            }
        } catch (CustomException ce) {
            throw ce;
        } catch (Exception jsonEx) {
            log.warn("Failed to parse bank error response body: {}", jsonEx.getMessage());
        }
    }
}
