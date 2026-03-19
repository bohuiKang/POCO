package com.poco.core.invest.api.response;

import lombok.Builder;
import lombok.Getter;
import java.math.BigDecimal;

@Getter
@Builder
public class InvestmentAccountResponse {
    private Long investmentAccountId;
    private String accountNo;
    private String status;
    private BigDecimal cashBalance;
}
