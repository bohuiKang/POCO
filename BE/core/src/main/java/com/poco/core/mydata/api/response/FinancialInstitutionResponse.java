package com.poco.core.mydata.api.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Schema(description = "금융사 정보 응답")
public class FinancialInstitutionResponse {

    @Schema(description = "금융사 식별 코드", example = "001")
    private String institutionCode;

    @Schema(description = "금융사 이름", example = "한국은행")
    private String institutionName;

    @Schema(description = "금융사 유형 (BANK, CARD, INVEST)", example = "BANK")
    private String institutionType;

    @Schema(description = "로고 이미지 URL", example = "https://example.com/logo.png")
    private String logoUrl;
}
