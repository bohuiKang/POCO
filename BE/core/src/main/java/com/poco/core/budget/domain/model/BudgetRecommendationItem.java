package com.poco.core.budget.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "budget_recommendation_items")
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class BudgetRecommendationItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "budget_recommendation_item_id")
    private Long budgetRecommendationItemId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "budget_recommendation_id")
    private BudgetRecommendation budgetRecommendation;

    @Column(nullable = false)
    private Long mainCategoryId;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal recommendedAmount;
}
