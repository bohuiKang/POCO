package com.poco.core.report.infrastructure.client;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.AllArgsConstructor;
import lombok.Builder;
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
public class AiReportClient {

    private final HttpClient httpClient;
    private final String aiApiUrl;
    // SNAKE_CASE 전략: getUserId() -> user_id, getReportYearMonth() -> report_year_month
    private final ObjectMapper objectMapper = new ObjectMapper()
            .setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE);

    public AiReportClient(@Value("${ai.api.url:http://jukang.duckdns.org:8800}") String aiApiUrl) {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .version(HttpClient.Version.HTTP_1_1)  // uvicorn은 HTTP/2 업그레이드 미지원 → 명시적 HTTP/1.1 고정
                .build();
        this.aiApiUrl = aiApiUrl;
    }

    public AiMonthlyReportResponse generateMonthlyReport(AiMonthlyReportRequest request) {
        String url = aiApiUrl + "/api/v1/monthly-report";

        try {
            log.info("AI 서버 월간 리포트 생성 요청 시작 - userId: {}, yearMonth: {}", request.getUserId(), request.getReportYearMonth());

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
                throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "AI 분석 서버로부터 올바른 응답을 받지 못했습니다.");
            }

            log.info("AI 서버 월간 리포트 생성 완료 - userId: {}", request.getUserId());
            return objectMapper.readValue(response.body(), AiMonthlyReportResponse.class);

        } catch (CustomException e) {
            throw e;
        } catch (Exception e) {
            log.error("AI 서버 통신 중 예외 발생: {}", e.getMessage(), e);
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "AI 월간 리포트 서버와 통신 중 오류가 발생했습니다.");
        }
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AiMonthlyReportRequest {
        @JsonProperty("user_id")
        private String userId;
        
        @JsonProperty("report_year_month")
        private String reportYearMonth;
        
        @JsonProperty("total_summary")
        private TotalSummary totalSummary;
        
        @JsonProperty("main_categories")
        private List<MainCategory> mainCategories;
        
        @JsonProperty("top_sub_categories")
        private List<TopSubCategory> topSubCategories;
        
        @JsonProperty("account_status")
        private List<AccountStatus> accountStatus;
        
        @JsonProperty("abnormal_signals")
        private List<String> abnormalSignals;

        @Getter
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class TotalSummary {
            @JsonProperty("current_month_spend")
            private int currentMonthSpend;
            @JsonProperty("previous_month_spend")
            private int previousMonthSpend;
            @JsonProperty("mom_change_rate")
            private double momChangeRate;
        }

        @Getter
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class MainCategory {
            @JsonProperty("category_id")
            private int categoryId;
            @JsonProperty("category_name")
            private String categoryName;
            @JsonProperty("spend_amount")
            private int spendAmount;
            @JsonProperty("spend_ratio")
            private double spendRatio;
            @JsonProperty("budget_usage_rate")
            private Double budgetUsageRate;
            @JsonProperty("mom_change_rate")
            private double momChangeRate;
        }

        @Getter
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class TopSubCategory {
            @JsonProperty("main_category_id")
            private int mainCategoryId;
            @JsonProperty("sub_category_name")
            private String subCategoryName;
            @JsonProperty("spend_amount")
            private int spendAmount;
            @JsonProperty("rank")
            private int rank;
        }

        @Getter
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class AccountStatus {
            @JsonProperty("account_id")
            private String accountId;
            @JsonProperty("account_name")
            private String accountName;
            @JsonProperty("spend_amount")
            private int spendAmount;
            @JsonProperty("spend_ratio")
            private double spendRatio;
        }
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AiMonthlyReportResponse {
        private String summary;
        private List<String> insights;
        private List<String> risks;
        private List<String> actions;
        private String tone;
    }
}
