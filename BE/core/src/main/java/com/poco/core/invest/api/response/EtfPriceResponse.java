package com.poco.core.invest.api.response;

import lombok.Builder;
import lombok.Getter;
import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class EtfPriceResponse {
    private LocalDate priceDate;
    private BigDecimal closePrice;
}
