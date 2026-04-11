package com.poco.core.invest.api.response;

import lombok.Builder;
import lombok.Getter;
import java.math.BigDecimal;

@Getter
@Builder
public class InvestmentHoldingResponse {
    private Long holdingId;
    private Long etfProductId;
    private String ticker;
    private String productName;
    private Integer quantity;
    private BigDecimal averageBuyPrice;
}
