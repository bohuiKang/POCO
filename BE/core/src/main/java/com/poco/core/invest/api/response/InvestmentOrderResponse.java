package com.poco.core.invest.api.response;

import com.poco.core.invest.domain.model.InvestmentOrder;
import lombok.Builder;
import lombok.Getter;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
public class InvestmentOrderResponse {
    private Long investmentOrderId;
    private Long investmentAccountId;
    private Long etfProductId;
    private InvestmentOrder.OrderType orderType;
    private Integer quantity;
    private BigDecimal price;
    private BigDecimal totalAmount;
    private InvestmentOrder.OrderStatus orderStatus;
    private LocalDateTime orderedAt;
}
