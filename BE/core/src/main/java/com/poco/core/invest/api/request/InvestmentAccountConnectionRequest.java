package com.poco.core.invest.api.request;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvestmentAccountConnectionRequest {
    private String brokerCode; // e.g., "SANDBOX"
    private String accountAlias;
}
