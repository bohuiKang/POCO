package com.poco.core.invest.api.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class InvestmentAccountConnectionPatchRequest {
    @Schema(description = "연동 상태", example = "DISCONNECTED")
    private String connectionStatus;
    
    @Schema(description = "표시용 별칭")
    private String accountAlias;
}
