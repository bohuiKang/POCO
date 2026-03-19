package com.poco.core.invest.api.response;

import lombok.Builder;
import lombok.Getter;
import java.math.BigDecimal;

@Getter
@Builder
public class EtfProductResponse {
    private Long etfProductId;
    private String ticker;
    private String productName;
    private String market;
    private String assetClass;
    private BigDecimal currentPrice;
    private BigDecimal priceChangeRate;
    private BigDecimal rsi14;
}
