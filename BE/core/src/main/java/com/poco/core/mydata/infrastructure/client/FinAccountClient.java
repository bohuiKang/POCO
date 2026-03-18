package com.poco.core.mydata.infrastructure.client;

import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class FinAccountClient extends AbstractFinClient {

    private final RestTemplate restTemplate;

    @Value("${fin.api.url}")
    private String finApiUrl;

    @Override
    protected RestTemplate getRestTemplate() {
        return restTemplate;
    }

    @Override
    protected String getFinApiUrl() {
        return finApiUrl;
    }

    public List<Map<String, Object>> getAccountsByUserId(Long bankUserId) {
        String url = finApiUrl + "/api/v1/accounts?userId=" + bankUserId;
        Map<String, Object> responseData = fetchData(url, "금융망 계좌 목록 조회 실패", "FinAccountClient.getAccountsByUserId");
        return (List<Map<String, Object>>) responseData.get("data");
    }

    public Map<String, Object> getAccountById(Long accountId) {
        String url = finApiUrl + "/api/v1/accounts/" + accountId;
        return fetchData(url, "금융망 계좌 상세 조회 실패", "FinAccountClient.getAccountById");
    }

    public List<Map<String, Object>> getTransactions(Long accountId, String from, String to) {
        String baseUrl = finApiUrl + "/api/v1/accounts/" + accountId + "/transactions";
        String url = buildUrlWithParams(baseUrl, from, to);

        Map<String, Object> responseData = fetchData(url, "금융망 거래 내역 조회 실패", "FinAccountClient.getTransactions");
        if (responseData == null) return java.util.Collections.emptyList();
        return (List<Map<String, Object>>) responseData.get("content");
    }
}
