package com.poco.fin.cards.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.OffsetDateTime;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
@Entity
@Table(name = "cards", schema = "bank_ledger")
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_id")
    private Long cardId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "linked_account_id", nullable = false)
    private Long linkedAccountId;

    @Column(name = "card_product_id", nullable = false)
    private Long cardProductId;

    @Column(name = "card_no", nullable = false, unique = true, length = 50)
    private String cardNo;

    @Column(name = "cvc_hash", nullable = false, length = 255)
    private String cvcHash;  // 발급 직후 평문 CVC 반환 후 여기엔 해시 저장

    @Column(name = "card_expiry_date", nullable = false)
    private LocalDate cardExpiryDate;

    @Column(nullable = false, length = 30)
    private String status;

    @Column(name = "issued_at", nullable = false)
    private OffsetDateTime issuedAt;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @Builder
    private Card(Long cardId, Long userId, Long linkedAccountId, Long cardProductId,
                 String cardNo, String cvcHash, LocalDate cardExpiryDate) {
        this.cardId = cardId;
        this.userId = userId;
        this.linkedAccountId = linkedAccountId;
        this.cardProductId = cardProductId;
        this.cardNo = cardNo;
        this.cvcHash = cvcHash;
        this.cardExpiryDate = cardExpiryDate;
        this.status = "ACTIVE";
        this.issuedAt = OffsetDateTime.now();
    }
}
