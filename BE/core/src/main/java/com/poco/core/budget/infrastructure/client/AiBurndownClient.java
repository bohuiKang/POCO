package com.poco.core.budget.infrastructure.client;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;

@Slf4j
@Component
public class AiBurndownClient {

    private final HttpClient httpClient;
    private final String aiApiUrl;
    private final ObjectMapper objectMapper;

    public AiBurndownClient(@Value("${ai.api.url:http://jukang.duckdns.org:8800}") String aiApiUrl) {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .version(HttpClient.Version.HTTP_1_1)
                .build();
        this.aiApiUrl = aiApiUrl;
        this.objectMapper = new ObjectMapper()
                .setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE)
                .configure(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }

    public AiBurndownResponse predictBurndown(Long userId, String yearMonth) {
        String url = aiApiUrl + "/api/v1/budget-burndown";
        AiBurndownRequest request = new AiBurndownRequest(userId.intValue(), yearMonth);

        try {
            log.info("AI 서버 예산 소진 예측 요청 시작 - userId: {}, yearMonth: {}", userId, yearMonth);

            String jsonBody = objectMapper.writeValueAsString(request);
            log.info("AI 서버로 전송할 JSON: {}", jsonBody);

            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(90))
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("AI 서버 응답 오류 - Status: {}, body: {}", response.statusCode(), response.body());
                throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "AI 예산 소진 예측 서버로부터 올바른 응답을 받지 못했습니다.");
            }

            log.info("AI 서버 예산 소진 예측 완료 - userId: {}", userId);

            return objectMapper.readValue(response.body(), AiBurndownResponse.class);

        } catch (CustomException e) {
            throw e;
        } catch (Exception e) {
            log.error("AI 서버 통신 중 예외 발생: {}", e.getMessage(), e);
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "AI 예산 소진 예측 서버와 통신 중 오류가 발생했습니다.");
        }
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AiBurndownRequest {
        @JsonProperty("user_id")
        private int userId;

        @JsonProperty("year_month")
        private String yearMonth;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AiBurndownResponse {
        private int userId;
        private String yearMonth;
        private String today;
        private int daysElapsed;
        private int daysRemaining;
        private List<CategoryBurndown> categories;

        @Getter
        @NoArgsConstructor
        @AllArgsConstructor
        public static class CategoryBurndown {
            private int categoryId;
            private String categoryName;
            private int targetAmount;
            private int spentAmount;
            private double dailyAvgWeighted;
            private Integer exhaustionDaysLeft;
            private String riskLevel;
            private String riskComment;
        }
    }
}
