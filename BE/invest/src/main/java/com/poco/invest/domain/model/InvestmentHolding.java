package com.poco.invest.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "holdings", schema = "invest")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class InvestmentHolding {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "holding_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "brokerage_account_id")
    private InvestmentAccount investmentAccount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "etf_product_id")
    private EtfProduct etfProduct;

    @Column(nullable = false)
    @Setter
    private Integer quantity;

    @Column(nullable = false)
    @Setter
    private BigDecimal averageBuyPrice;

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    public void updateHolding(int deltaQuantity, BigDecimal currentPrice) {
        if (deltaQuantity > 0) {
            // Buying: Simple weighted average
            BigDecimal totalOldValue = averageBuyPrice.multiply(BigDecimal.valueOf(quantity));
            BigDecimal totalNewValue = currentPrice.multiply(BigDecimal.valueOf(deltaQuantity));
            this.quantity += deltaQuantity;
            this.averageBuyPrice = totalOldValue.add(totalNewValue)
                    .divide(BigDecimal.valueOf(this.quantity), 2, java.math.RoundingMode.HALF_UP);
        } else {
            // Selling: Reduce quantity, keep average buy price the same
            int absDelta = Math.abs(deltaQuantity);
            if (this.quantity < absDelta) {
                throw new IllegalArgumentException("Insufficient holdings");
            }
            this.quantity -= absDelta;
        }
        this.updatedAt = LocalDateTime.now();
    }
}
