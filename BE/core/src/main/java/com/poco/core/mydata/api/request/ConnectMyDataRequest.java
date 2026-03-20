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

    @Schema(description = "사용자 식별자", example = "1")
    private Long userId;

    @Schema(description = "연동 기관 식별자 목록", example = "[\"shinhan\", \"kookmin\"]")
    private List<String> institutionIds;

    @Schema(description = "인증서 PIN 번호", example = "123456")
    @NotEmpty
    private String pin;

    @Schema(description = "연동 유형 (MY_DATA)", example = "MY_DATA")
    private String connectionType;
}
