package com.poco.core.invest.api.request;

import com.poco.core.invest.domain.model.InvestmentOrder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Getter
@NoArgsConstructor
public class InvestmentOrderRequest {
    private Long investmentAccountId;
    private Long etfProductId;
    private InvestmentOrder.OrderType orderType;
    private Integer quantity;
    private BigDecimal price;
    private String certificatePin;
}
