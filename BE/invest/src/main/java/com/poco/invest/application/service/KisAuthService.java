package com.poco.invest.application.service;

import com.poco.invest.common.config.KisProperties;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class KisAuthService {

    private final KisProperties kisProperties;
    private final RestTemplate restTemplate = new RestTemplate();

    private String accessToken;
    private long tokenExpiryTime;
    private String approvalKey;

    public String getAccessToken() {
        if (accessToken != null && System.currentTimeMillis() < tokenExpiryTime) {
            return accessToken;
        }
        return refreshAccessToken();
    }

    public synchronized String refreshAccessToken() {
        log.info("Refreshing KIS Access Token...");
        String url = kisProperties.getBaseUrl() + "/oauth2/tokenP";

        Map<String, String> body = new HashMap<>();
        body.put("grant_type", "client_credentials");
        body.put("appkey", kisProperties.getAppKey());
        body.put("appsecret", kisProperties.getAppSecret());

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, String>> request = new HttpEntity<>(body, headers);

        try {
            TokenResponse response = restTemplate.postForObject(url, request, TokenResponse.class);
            if (response != null && response.getAccess_token() != null) {
                this.accessToken = response.getAccess_token();
                // Buffer of 60 seconds before actual expiry
                this.tokenExpiryTime = System.currentTimeMillis() + (response.getExpires_in() - 60) * 1000L;
                log.info("Successfully refreshed KIS Access Token.");
                return this.accessToken;
            }
        } catch (Exception e) {
            log.error("Failed to refresh KIS Access Token", e);
        }
        return null;
    }

    public synchronized String getApprovalKey() {
        if (approvalKey != null) {
            return approvalKey;
        }
        return refreshApprovalKey();
    }

    public synchronized String refreshApprovalKey() {
        log.info("Requesting KIS WebSocket Approval Key...");
        String url = kisProperties.getBaseUrl() + "/oauth2/Approval";

        Map<String, String> body = new HashMap<>();
        body.put("grant_type", "client_credentials");
        body.put("appkey", kisProperties.getAppKey());
        body.put("secretkey", kisProperties.getAppSecret());

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, String>> request = new HttpEntity<>(body, headers);

        try {
            ApprovalResponse response = restTemplate.postForObject(url, request, ApprovalResponse.class);
            if (response != null && response.getApproval_key() != null) {
                this.approvalKey = response.getApproval_key();
                log.info("Successfully received KIS Approval Key.");
                return this.approvalKey;
            }
        } catch (Exception e) {
            log.error("Failed to get KIS Approval Key", e);
        }
        return null;
    }

    @Data
    public static class TokenResponse {
        private String access_token;
        private String token_type;
        private int expires_in;
    }

    @Data
    public static class ApprovalResponse {
        private String approval_key;
    }
}
