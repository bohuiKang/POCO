package com.poco.core.cardrecommendation.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "card_products", schema = "poco_core")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class CardProduct {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long cardProductId;

    @Column(nullable = false, length = 100)
    private String cardIssuerName;       // card_issuer_name (DBGUIDE)

    @Column(nullable = false, length = 150)
    private String cardName;             // card_name

    @Column(nullable = false, length = 100)
    private String cardTypeName;         // card_type_name

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal annualFee;        // annual_fee

    @Column(length = 2048)
    private String cardImageUrl;         // card_image_url

    @Column(columnDefinition = "TEXT")
    private String cardDescription;      // card_description

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "ACTIVE";    // status

    @Builder.Default
    @OneToMany(mappedBy = "cardProduct", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CardProductBenefit> benefits = new ArrayList<>();
}
