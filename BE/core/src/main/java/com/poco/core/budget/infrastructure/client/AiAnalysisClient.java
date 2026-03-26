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

/**
 * AI 분석 서버와의 인터페이스를 담당하는 클라이언트입니다.
 *
 * [주의] AI 서버 응답이 올 때까지 동기적으로 대기(Blocking)합니다.
 */
@Slf4j
@Component
public class AiAnalysisClient {

    private final HttpClient httpClient;
    private final String aiApiUrl;
    private final ObjectMapper objectMapper = new ObjectMapper()
            .setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE)
            .configure(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false)
            .setVisibility(com.fasterxml.jackson.annotation.PropertyAccessor.FIELD, com.fasterxml.jackson.annotation.JsonAutoDetect.Visibility.ANY);

    public AiAnalysisClient(@Value("${ai.api.url:http://jukang.duckdns.org:8800}") String aiApiUrl) {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .version(HttpClient.Version.HTTP_1_1)  // uvicorn HTTP/2 업그레이드 미지원 → HTTP/1.1 고정
                .build();
        this.aiApiUrl = aiApiUrl;
    }

    /**
     * AI 서버에 예산 추천을 요청합니다.
     * AI 서버는 user_id + year_month 만 받고 DB를 직접 조회하여 분석합니다.
     *
     * @param userId    사용자 ID
     * @param yearMonth 추천 대상 월 (YYYYMM 형식, 예: 202604)
     * @return AI가 추천하는 카테고리별 예산 항목 리스트
     */
    public List<AiBudgetRecommendationItem> recommendBudget(Long userId, String yearMonth) {
        String url = aiApiUrl + "/api/v1/budget-recommend";

        AiBudgetRequest request = new AiBudgetRequest(userId.intValue(), yearMonth);

        try {
            log.info("AI 서버 예산 추천 요청 시작 - userId: {}, yearMonth: {}", userId, yearMonth);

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
                throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "AI 예산 추천 서버로부터 올바른 응답을 받지 못했습니다.");
            }

            log.info("AI 서버 예산 추천 완료 - userId: {}", userId);

            // AI 서버는 List<RecommendedCategory> 형식으로 반환
            return objectMapper.readValue(
                    response.body(),
                    objectMapper.getTypeFactory().constructCollectionType(List.class, AiBudgetRecommendationItem.class)
            );

        } catch (CustomException e) {
            throw e;
        } catch (Exception e) {
            log.error("AI 서버 통신 중 예외 발생: {}", e.getMessage(), e);
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "AI 예산 추천 서버와 통신 중 오류가 발생했습니다.");
        }
    }

    /**
     * AI 서버 요청 DTO
     * AI 서버 BudgetRecommendRequest(user_id, year_month)와 일치
     */
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AiBudgetRequest {
        @JsonProperty("user_id")
        private int userId;

        @JsonProperty("year_month")
        private String yearMonth;
    }

    /**
     * AI 서버 응답 DTO
     * AI 서버 RecommendedCategory(main_category_id, category_name, recommended_amount)와 일치
     */
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AiBudgetRecommendationItem {
        @JsonProperty("main_category_id")
        private Long mainCategoryId;

        @JsonProperty("category_name")
        private String categoryName;

        @JsonProperty("recommended_amount")
        private Long recommendedAmount;

        @JsonProperty("account_id")
        private Long accountId;  // AI가 자동 배정한 계좌 ID (null 가능)
    }
}
