package com.poco.core.budget.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "budgets", schema = "poco_core")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Budget {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "budget_id")
    private Long budgetId;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false, length = 6) // YYYYMM (Schema format)
    private String budgetYearMonth;

    @Column(name = "year_month", nullable = false, length = 6)
    private String yearMonth;

    @Column(nullable = false)
    private Long mainCategoryId;

    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal targetAmount;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public void updateTargetAmount(BigDecimal newAmount) {
        this.targetAmount = newAmount;
    }
}
