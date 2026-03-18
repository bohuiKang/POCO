package com.poco.core.invest.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "invest_investment_holdings")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class InvestmentHolding {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long holdingId;

    @Column(nullable = false)
    private Long investmentAccountId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "etf_product_id", nullable = false)
    private EtfProduct etfProduct;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal averageBuyPrice;

    public void updateHolding(int deltaQuantity, BigDecimal price) {
        if (deltaQuantity > 0) {
            // 매수 시 평단가 계산: (기존수량*기존평단가 + 추가수량*매수가) / 전체수량
            BigDecimal totalValue = averageBuyPrice.multiply(new BigDecimal(quantity))
                    .add(price.multiply(new BigDecimal(deltaQuantity)));
            this.quantity += deltaQuantity;
            this.averageBuyPrice = totalValue.divide(new BigDecimal(quantity), 2, java.math.RoundingMode.HALF_UP);
        } else {
            // 매도 시 수량만 감소 (평단가는 유지)
            this.quantity += deltaQuantity;
        }
    }
}
