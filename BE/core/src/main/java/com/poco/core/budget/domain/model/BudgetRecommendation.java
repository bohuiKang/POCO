package com.poco.core.budget.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "budget_recommendations")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class BudgetRecommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "budget_recommendation_id")
    private Long budgetRecommendationId;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false, length = 20)
    private String scope; // initial, next-month

    @Column(length = 6)
    private String yearMonth;

    @Column(precision = 15, scale = 2)
    private java.math.BigDecimal recommendedTotalBudgetAmount;

    @Builder.Default
    @OneToMany(mappedBy = "budgetRecommendation", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BudgetRecommendationItem> items = new ArrayList<>();

    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }

    public void addItem(BudgetRecommendationItem item) {
        items.add(item);
        item.setBudgetRecommendation(this);
    }
}
