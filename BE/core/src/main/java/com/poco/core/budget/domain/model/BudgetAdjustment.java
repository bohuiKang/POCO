package com.poco.core.budget.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "budget_adjustments")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class BudgetAdjustment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "budget_adjustment_id")
    private Long budgetAdjustmentId;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false, length = 6)
    private String yearMonth;

    @Column(nullable = false, length = 30)
    private String reasonType; // OVERSPENDING, etc.

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AdjustmentStatus status;

    @Builder.Default
    @OneToMany(mappedBy = "budgetAdjustment", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BudgetAdjustmentItem> items = new ArrayList<>();

    private LocalDateTime createdAt;

    public enum AdjustmentStatus {
        PROPOSED, CONFIRMED, DISMISSED
    }

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        if (this.status == null) this.status = AdjustmentStatus.PROPOSED;
    }
}
