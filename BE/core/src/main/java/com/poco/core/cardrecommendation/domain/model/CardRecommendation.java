package com.poco.core.cardrecommendation.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "card_recommendations")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class CardRecommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long cardRecommendationId;

    @Column(nullable = false)
    private Long userId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_product_id", nullable = false)
    private CardProduct cardProduct;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal expectedMonthlySavings;

    @Builder.Default
    @OneToMany(mappedBy = "cardRecommendation", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CardRecommendationReason> recommendedReasons = new ArrayList<>();

    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }
}
