package com.poco.core.card.domain.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "card_transactions", schema = "bank_integration")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@EntityListeners(AuditingEntityListener.class)
public class CardTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_transaction_id")
    private Long cardTransactionId;

    @Column(nullable = false)
    private Long cardId;

    @Column(name = "fin_card_transaction_id", nullable = false)
    private Long finCardTransactionId;

    @Column(nullable = false, length = 100)
    private String transactionUniqueNo;

    private Long categoryId;

    @Column(length = 100)
    private String categoryName;

    private Long merchantId;

    @Column(length = 150)
    private String merchantName;

    @Column(nullable = false)
    private LocalDate transactionDate;

    @Column(nullable = false)
    private LocalTime transactionTime;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal transactionBalance;

    @Column(length = 30)
    private String cardStatus;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
