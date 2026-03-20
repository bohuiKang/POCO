package com.poco.invest.api.response;

import java.math.BigDecimal;
import java.util.List;

public class InternalProductResponses {

    public record ProductResponse(
            Long etfProductId,
            String ticker,
            String productName,
            String market,
            String assetClass,
            BigDecimal currentPrice,
            BigDecimal priceChangeRate,
            BigDecimal rsi14,
            BigDecimal ma5,
            BigDecimal ma20,
            BigDecimal ma60,
            BigDecimal ma120
    ) {}

    public record ProductPriceHistoryResponse(
            String ticker,
            List<PricePoint> history
    ) {}

    public record PricePoint(
            String recordedAt,
            BigDecimal price,
            BigDecimal changeAmount,
            BigDecimal changeRate
    ) {}

    public record InvestmentUserResponse(
            Long investmentUserId,
            Long pocoUserId,
            String name,
            String phoneNumber,
            String status
    ) {}

    public record AccountConnectionResponse(
            Long investmentAccountConnectionId,
            Long investmentUserId,
            String brokerCode,
            String connectionStatus,
            String connectedAt
    ) {}
}
