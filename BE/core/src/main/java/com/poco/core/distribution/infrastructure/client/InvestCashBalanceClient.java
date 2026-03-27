package com.poco.core.distribution.infrastructure.client;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.Map;

/**
 * invest 서버 내부 API 클라이언트
 * 스윕 이체 완료 후 증권 계좌 예수금(cashBalance)을 자동으로 충전한다.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class InvestCashBalanceClient {

    private final RestTemplate restTemplate;

    @Value("${invest.api.url}")
    private String investApiUrl;

    /**
     * pocoUserId의 invest 계좌에 스윕 금액만큼 예수금 충전
     * 실패해도 스윕 이체 자체를 롤백하지 않음 (fire-and-forget)
     */
    public void addCash(Long pocoUserId, BigDecimal amount) {
        try {
            String url = investApiUrl + "/internal/api/v1/investment-accounts/by-poco-user/" + pocoUserId + "/add-cash";
            Map<String, Object> body = Map.of("amount", amount);
            restTemplate.exchange(url, HttpMethod.PATCH, new HttpEntity<>(body), Void.class);
            log.info("[invest] cashBalance 충전 완료 — pocoUserId: {}, amount: {}", pocoUserId, amount);
        } catch (Exception e) {
            // invest 서버 미연동 또는 장애 시 스윕 이체를 롤백하지 않고 경고만 남김
            log.warn("[invest] cashBalance 충전 실패 (스윕 이체는 유지됨) — pocoUserId: {}, reason: {}", pocoUserId, e.getMessage());
        }
    }
}
