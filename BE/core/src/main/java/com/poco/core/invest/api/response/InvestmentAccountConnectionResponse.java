package com.poco.core.invest.api.response;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InvestmentAccountConnectionResponse {
    private Long investmentAccountConnectionId;
    private String brokerCode;
    private String connectionStatus;
    private LocalDateTime connectedAt;
}
