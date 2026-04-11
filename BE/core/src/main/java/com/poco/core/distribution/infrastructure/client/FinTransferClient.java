package com.poco.core.distribution.infrastructure.client;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class FinTransferClient {

    private final RestTemplate restTemplate;

    @Value("${fin.api.url}")
    private String finApiUrl;

    /**
     * fin 서버의 이체 API 호출
     * POST /api/v1/transfers
     */
    public void transfer(String fromAccountNo, String toAccountNo, BigDecimal amount, String memo) {
        String url = finApiUrl + "/api/v1/transfers";
        Map<String, Object> body = Map.of(
            "fromAccountNo", fromAccountNo,
            "toAccountNo",   toAccountNo,
            "amount",        amount.longValue(),
            "memo",          memo
        );
        ResponseEntity<Map> response = restTemplate.postForEntity(url, body, Map.class);
        if (!response.getStatusCode().is2xxSuccessful()) {
            throw new RuntimeException("이체 실패: " + fromAccountNo + " → " + toAccountNo + " (" + amount + "원)");
        }
    }
}
