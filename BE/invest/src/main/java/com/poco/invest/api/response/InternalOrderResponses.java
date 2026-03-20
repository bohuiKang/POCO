package com.poco.invest.api.response;

import java.math.BigDecimal;

public class InternalOrderResponses {

    public record OrderResponse(
            Long orderId,
            Long investmentAccountId,
            Long etfProductId,
            String ticker,
            String orderType,
            BigDecimal price,
            Long quantity,
            BigDecimal totalAmount,
            String status,
            String orderedAt
    ) {}

    public record HoldingResponse(
            Long holdingId,
            Long etfProductId,
            String ticker,
            Long quantity,
            BigDecimal averagePrice
    ) {}

    public record InvestmentAccountResponse(
            Long investmentAccountId,
            Long investmentUserId,
            String accountNo,
            String status,
            BigDecimal cashBalance
    ) {}
}
