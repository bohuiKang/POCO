package com.poco.core.invest.api.response;

import lombok.Builder;
import lombok.Getter;
import java.time.LocalDateTime;

@Getter
@Builder
public class InvestmentAccountConnectionResponse {
    private Long investmentAccountConnectionId;
    private String institutionCode;
    private String connectionStatus;
    private LocalDateTime connectedAt;
}
