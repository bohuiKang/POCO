package com.poco.core.mydata.infrastructure.client;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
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
        List<Map<String, Object>> accounts = fetchData(url, new ParameterizedTypeReference<FinResponse<List<Map<String, Object>>>>() {}, "FinAccountClient.getAccountsByUserId");
        return accounts != null ? accounts : Collections.emptyList();
    }

    public Map<String, Object> getAccountById(Long accountId) {
        String url = finApiUrl + "/api/v1/accounts/" + accountId;
        return fetchData(url, new ParameterizedTypeReference<FinResponse<Map<String, Object>>>() {}, "FinAccountClient.getAccountById");
    }

    public List<Map<String, Object>> getTransactionsByAccountId(Long accountId, String from, String to) {
        String url = buildUrlWithParams(getFinApiUrl() + "/api/v1/accounts/" + accountId + "/transactions", from, to);
        PageResponse<Map<String, Object>> pageResponse = fetchData(url, new ParameterizedTypeReference<FinResponse<PageResponse<Map<String, Object>>>>() {}, "FinAccountClient.getTransactionsByAccountId");
        return pageResponse != null ? pageResponse.content() : List.of();
    }

}
