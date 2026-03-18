package com.poco.core.cardrecommendation.domain.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "card_recommendation_reasons")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class CardRecommendationReason {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long cardRecommendationReasonId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_recommendation_id")
    private CardRecommendation cardRecommendation;

    @Column(nullable = false, length = 200)
    private String reasonText;
}
