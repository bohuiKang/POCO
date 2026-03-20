package com.poco.core.mydata.api.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import java.util.List;

@Getter
@Builder
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Schema(description = "금융사 정보 응답")
public class FinancialInstitutionResponse {

    @Schema(description = "금융사 식별 코드", example = "shinhan")
    private String institutionId;

    @Schema(description = "금융사 이름", example = "신한은행")
    private String institutionName;

    @Schema(description = "연동 유형 목록 (MY_DATA, OPENBANKING)", example = "[\"MY_DATA\"]")
    private List<String> integrationTypes;
}
