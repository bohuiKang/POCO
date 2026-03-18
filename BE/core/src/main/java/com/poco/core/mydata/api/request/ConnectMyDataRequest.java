package com.poco.core.mydata.api.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
@Schema(description = "마이데이터 연동 요청")
public class ConnectMyDataRequest {

    @NotEmpty(message = "연동할 금융사 코드는 최소 하나 이상이어야 합니다.")
    @Schema(description = "연동할 금융사 코드 목록", example = "[\"001\", \"088\"]")
    private List<String> institutionCodes;
}
