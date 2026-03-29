package com.poco.core.distribution.domain.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "budget_distribution_proposals", schema = "poco_core")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
public class BudgetDistributionProposal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "proposal_id")
    private Long proposalId;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false, length = 6)
    private String yearMonth;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal salaryAmount;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "PENDING"; // PENDING / CONFIRMED / CANCELLED

    @Column(length = 20)
    @Builder.Default
    private String type = "REGULAR"; // REGULAR / INITIAL

    @Column(name = "confirmed_at")
    private LocalDateTime confirmedAt;

    @OneToMany(mappedBy = "proposal", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<BudgetDistributionProposalItem> items = new ArrayList<>();

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public void confirm() { 
        this.status = "CONFIRMED"; 
        this.confirmedAt = LocalDateTime.now();
    }
    public void cancel()  { this.status = "CANCELLED"; }
    
    public void setType(String type) { this.type = type; }
}
