package com.poco.core.budget.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "budget_adjustment_items")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class BudgetAdjustmentItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "budget_adjustment_item_id")
    private Long budgetAdjustmentItemId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "budget_adjustment_id")
    private BudgetAdjustment budgetAdjustment;

    @Column(nullable = false)
    private Long mainCategoryId;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal currentAmount;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal proposedAmount;
}
