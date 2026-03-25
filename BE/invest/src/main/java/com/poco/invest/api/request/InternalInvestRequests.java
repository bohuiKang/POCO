package com.poco.invest.api.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

public class InternalInvestRequests {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "투자 사용자 등록 요청 ✨")
    public static class InvestmentUserRegisterRequest {
        @Schema(description = "POCO 사용자 ID", example = "1")
        private Long pocoUserId;
        @Schema(description = "사용자 이름", example = "홍길동")
        private String name;
        @Schema(description = "전화번호", example = "010-1234-5678")
        private String phoneNumber;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "투자 계좌 연동 요청 ✨")
    public static class AccountConnectionRequest {
        @Schema(description = "투자 사용자 ID", example = "1")
        private Long investmentUserId;
        @Schema(description = "증권사 코드", example = "238")
        private String brokerCode;
        @Schema(description = "금융망 미래에셋 계좌번호", example = "23812345678")
        private String finAccountNo;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "투자 주문 요청 ✨")
    public static class OrderRequest {
        @Schema(description = "투자 계좌 ID", example = "1")
        private Long investmentAccountId;
        @Schema(description = "ETF 상품 ID", example = "1")
        private Long etfProductId;
        @Schema(description = "티커", example = "KODX200")
        private String ticker;
        @Schema(description = "주문 유형 (BUY/SELL)", example = "BUY")
        private String side;
        @Schema(description = "주문 가격", example = "35000")
        private java.math.BigDecimal price;
        @Schema(description = "주문 수량", example = "10")
        private Long quantity;
    }
}
