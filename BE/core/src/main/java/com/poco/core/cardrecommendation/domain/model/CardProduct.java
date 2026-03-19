package com.poco.core.cardrecommendation.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "card_products")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class CardProduct {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long cardProductId;

    @Column(nullable = false, length = 100)
    private String cardName;

    @Column(nullable = false, length = 50)
    private String cardIssuer;

    @Column(length = 255)
    private String cardImageUrl;

    @Column
    private Integer baselinePerformance;

    @Builder.Default
    @OneToMany(mappedBy = "cardProduct", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CardProductBenefit> benefits = new ArrayList<>();
}
