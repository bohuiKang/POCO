package com.poco.core.budget.infrastructure.client;

import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.List;

/**
 * AI 분석 서버와의 인터페이스를 담당하는 클라이언트입니다.
 * 
 * [주의] 현재 설계상 AI 분석 결과가 올 때까지 동기적으로 대기(Blocking)합니다.
 * AI 서버의 응답 속도에 따라 HTTP 타임아웃 설정을 조정해야 할 수 있습니다.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AiAnalysisClient {

    private final RestTemplate restTemplate;

    @Value("${ai.api.url:http://localhost:8081}") // 추후 설정 파일로 분리 가능
    private String aiApiUrl;

    /**
     * AI 서버에 사용자의 급여 정보를 기반으로 예산 추천안을 요청합니다.
     * 
     * @param userId 사용자 ID
     * @param salaryAmount 급여액
     * @param salaryDay 급여일
     * @return AI가 추천하는 카테고리별 예산 항목 리스트
     */
    public AiBudgetRecommendationResponse recommendBudget(Long userId, Long salaryAmount, Integer salaryDay) {
        String url = aiApiUrl + "/ai/v1/analysis/budget-recommendation";
        
        // AI 서버 요청 객체 (형식은 협의 후 수정될 수 있음)
        AiBudgetRequest request = new AiBudgetRequest(userId, salaryAmount, salaryDay);

        try {
            log.info("AI 서버 분석 요청 시작 - userId: {}", userId);
            
            // AI 서버로부터 분석 결과를 받을 때까지 동기적으로 대기
            ResponseEntity<AiBudgetRecommendationResponse> response = restTemplate.postForEntity(
                    url, 
                    request, 
                    AiBudgetRecommendationResponse.class
            );

            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                log.error("AI 서버 응답 오류 - Status: {}", response.getStatusCode());
                throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "AI 분석 서버로부터 올바른 응답을 받지 못했습니다.");
            }

            log.info("AI 서버 분석 완료 - userId: {}", userId);
            return response.getBody();

        } catch (Exception e) {
            log.error("AI 서버 통신 중 예외 발생: {}", e.getMessage());
            // 실 운영 환경에서는 AI 서버 장애 시 기본 추천 로직(Fallback)으로 전환하는 것을 고려하십시오.
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "AI 분석 서버와 통신 중 오류가 발생했습니다.");
        }
    }

    /**
     * AI 서버 요청 DTO
     */
    @Getter
    @NoArgsConstructor
    public static class AiBudgetRequest {
        private Long userId;
        private Long salaryAmount;
        private Integer salaryDay;

        public AiBudgetRequest(Long userId, Long salaryAmount, Integer salaryDay) {
            this.userId = userId;
            this.salaryAmount = salaryAmount;
            this.salaryDay = salaryDay;
        }
    }

    /**
     * AI 서버 응답 DTO
     * (카테고리별 비율 및 추천 금액 정보를 포함)
     */
    @Getter
    @NoArgsConstructor
    public static class AiBudgetRecommendationResponse {
        private Long userId;
        private BigDecimal totalRecommendedAmount;
        private List<AiBudgetItem> items;

        @Getter
        @NoArgsConstructor
        public static class AiBudgetItem {
            private Long mainCategoryId;    // 카테고리 ID
            private String categoryName;    // 카테고리명 (표시용)
            private Double ratio;           // 권장 비율 (0.0 ~ 1.0)
            private BigDecimal amount;      // 권장 금액
        }
    }
}
