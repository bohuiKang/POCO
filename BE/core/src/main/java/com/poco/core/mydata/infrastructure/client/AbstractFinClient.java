package com.poco.core.mydata.infrastructure.client;

import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

@Slf4j
public abstract class AbstractFinClient {

    protected abstract RestTemplate getRestTemplate();
    protected abstract String getFinApiUrl();

    protected <T> T fetchData(String url, ParameterizedTypeReference<FinResponse<T>> typeReference, String logPrefix) {
        try {
            ResponseEntity<FinResponse<T>> response = getRestTemplate().exchange(
                    url,
                    HttpMethod.GET,
                    null,
                    typeReference
            );

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return response.getBody().data();
            }
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 응답이 비정상적입니다. (Status: " + response.getStatusCode() + ")");
        } catch (CustomException e) {
            throw e;
        } catch (HttpStatusCodeException e) {
            log.error("{} failed: URL={}, Status={}, Body={}", logPrefix, url, e.getStatusCode(), e.getResponseBodyAsString());
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 통신 중 오류가 발생했습니다. (HTTP " + e.getStatusCode() + ")");
        } catch (Exception e) {
            log.error("{} failed: URL={}, Error={}", logPrefix, url, e.getMessage(), e);
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융망 통신 중 오류가 발생했습니다. (" + e.getClass().getSimpleName() + ")");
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
