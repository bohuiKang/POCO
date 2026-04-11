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
public class FinCardClient extends AbstractFinClient {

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

    public List<Map<String, Object>> getCardsByUserId(Long userId) {
        String url = getFinApiUrl() + "/api/v1/cards?userId=" + userId;
        PageResponse<Map<String, Object>> pageResponse = fetchData(url, new ParameterizedTypeReference<FinResponse<PageResponse<Map<String, Object>>>>() {}, "FinCardClient.getCardsByUserId");
        return pageResponse != null ? pageResponse.content() : List.of();
    }

    public Map<String, Object> getCardById(Long cardId) {
        String url = finApiUrl + "/api/v1/cards/" + cardId;
        return fetchData(url, new ParameterizedTypeReference<FinResponse<Map<String, Object>>>() {}, "FinCardClient.getCardById");
    }

    public List<Map<String, Object>> getTransactionsByCardId(Long cardId, String from, String to) {
        String url = buildUrlWithParams(getFinApiUrl() + "/api/v1/cards/" + cardId + "/transactions", from, to);
        PageResponse<Map<String, Object>> pageResponse = fetchData(url, new ParameterizedTypeReference<FinResponse<PageResponse<Map<String, Object>>>>() {}, "FinCardClient.getTransactionsByCardId");
        return pageResponse != null ? pageResponse.content() : List.of();
    }
}
