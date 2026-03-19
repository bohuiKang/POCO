package com.poco.core.mydata.infrastructure.client;

import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Slf4j
public abstract class AbstractFinClient {

    protected abstract RestTemplate getRestTemplate();
    protected abstract String getFinApiUrl();

    protected Map<String, Object> fetchData(String url, String errorMessage, String logPrefix) {
        try {
            ResponseEntity<Map> response = getRestTemplate().getForEntity(url, Map.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return (Map<String, Object>) response.getBody().get("data");
            }
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, errorMessage);
        } catch (CustomException e) {
            throw e;
        } catch (Exception e) {
            log.error("{} failed: {}", logPrefix, e.getMessage());
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 통신 중 오류가 발생했습니다.");
        }
    }

    protected String buildUrlWithParams(String baseUrl, String from, String to) {
        StringBuilder url = new StringBuilder(baseUrl);
        if (from != null || to != null) {
            url.append("?");
            if (from != null) url.append("from=").append(from);
            if (to != null) {
                if (from != null) url.append("&");
                url.append("to=").append(to);
            }
        }
        return url.toString();
    }
}
