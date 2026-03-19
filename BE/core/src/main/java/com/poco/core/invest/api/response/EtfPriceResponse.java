package com.poco.core.invest.api.response;

import lombok.Builder;
import lombok.Getter;
import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class EtfPriceResponse {
    private String ticker;
    private List<PricePoint> history;

    @Getter
    @Builder
    public static class PricePoint {
        private String recordedAt;
        private BigDecimal price;
        private BigDecimal changeAmount;
        private BigDecimal changeRate;
    }
}
