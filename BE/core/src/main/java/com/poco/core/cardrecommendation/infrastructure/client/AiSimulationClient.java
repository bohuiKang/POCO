package com.poco.core.cardrecommendation.infrastructure.client;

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
import java.util.Map;

/**
 * AI 서버의 카드 추천 시뮬레이션 엔드포인트(/api/v1/simulate)와 통신하는 클라이언트.
 *
 * AI 서버는 SpendingProfile + CardCandidates를 받아
 * LangGraph 기반으로 최적 카드를 분석한 SimulationResponse를 반환합니다.
 */
@Slf4j
@Component
public class AiSimulationClient {

    private final HttpClient httpClient;
    private final String aiApiUrl;
    private final ObjectMapper objectMapper = new ObjectMapper()
            .setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE);

    public AiSimulationClient(@Value("${ai.api.url:http://jukang.duckdns.org:8800}") String aiApiUrl) {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .version(HttpClient.Version.HTTP_1_1)
                .build();
        this.aiApiUrl = aiApiUrl;
    }

    /**
     * AI 서버에 카드 추천 시뮬레이션을 요청합니다.
     *
     * @param request {spending_profile, card_candidates} 형식
     * @return AI 추천 결과 (추천 1위 + 비교 카드 목록)
     */
    public AiSimulationResponse simulate(AiSimulationRequest request) {
        String url = aiApiUrl + "/api/v1/simulate";

        try {
            log.info("AI 서버 카드 시뮬레이션 요청 시작 - userId: {}, month: {}",
                    request.getSpendingProfile().getUserId(),
                    request.getSpendingProfile().getMonth());

            String jsonBody = objectMapper.writeValueAsString(request);
            log.info("AI 서버로 전송할 JSON (일부): {}...", jsonBody.substring(0, Math.min(200, jsonBody.length())));

            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(120))
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("AI 서버 응답 오류 - Status: {}, body: {}", response.statusCode(), response.body());
                throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "AI 카드 시뮬레이션 서버로부터 올바른 응답을 받지 못했습니다.");
            }

            log.info("AI 서버 카드 시뮬레이션 완료");
            return objectMapper.readValue(response.body(), AiSimulationResponse.class);

        } catch (CustomException e) {
            throw e;
        } catch (Exception e) {
            log.error("AI 서버 통신 중 예외 발생: {}", e.getMessage(), e);
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "AI 카드 시뮬레이션 서버와 통신 중 오류가 발생했습니다.");
        }
    }

    // ============================================================
    // Request DTOs
    // ============================================================

    /**
     * AI 서버 요청 최상위 구조
     * { "spending_profile": {...}, "card_candidates": [...] }
     */
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AiSimulationRequest {
        @JsonProperty("spending_profile")
        private SpendingProfileDto spendingProfile;

        @JsonProperty("card_candidates")
        private List<CardCandidateDto> cardCandidates;
    }

    /**
     * AI 서버 SpendingProfile
     * { user_id, month, categories, total_spending }
     */
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SpendingProfileDto {
        @JsonProperty("user_id")
        private String userId;

        @JsonProperty("month")
        private String month;  // "2026-03" 형식

        @JsonProperty("categories")
        private Map<String, Integer> categories;  // {"FOOD": 130000, "TRANSPORT": 18000}

        @JsonProperty("total_spending")
        private int totalSpending;
    }

    /**
     * AI 서버 CardCandidate
     */
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CardCandidateDto {
        @JsonProperty("card_id")
        private String cardId;

        @JsonProperty("card_name")
        private String cardName;

        @JsonProperty("benefit_categories")
        private List<String> benefitCategories;

        @JsonProperty("expected_benefit")
        private int expectedBenefit;

        @JsonProperty("monthly_limit")
        private int monthlyLimit;

        @JsonProperty("min_spending_requirement")
        private int minSpendingRequirement;

        @JsonProperty("annual_fee")
        private int annualFee;

        @JsonProperty("notes")
        private String notes;
    }

    // ============================================================
    // Response DTOs
    // ============================================================

    /**
     * AI 서버 SimulationResponse
     */
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AiSimulationResponse {
        private String summary;

        @JsonProperty("recommended_card")
        private RecommendedCardInfo recommendedCard;

        private List<String> reasons;

        private List<ComparisonCardInfo> comparison;

        private List<String> cautions;

        @JsonProperty("next_actions")
        private List<String> nextActions;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecommendedCardInfo {
        @JsonProperty("card_id")
        private String cardId;

        @JsonProperty("card_name")
        private String cardName;

        @JsonProperty("expected_benefit")
        private int expectedBenefit;

        @JsonProperty("monthly_limit")
        private int monthlyLimit;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ComparisonCardInfo {
        @JsonProperty("card_id")
        private String cardId;

        @JsonProperty("card_name")
        private String cardName;

        @JsonProperty("expected_benefit")
        private int expectedBenefit;

        private String notes;
    }
}
