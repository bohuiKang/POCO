package com.poco.core.transaction.domain.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "transaction_category_corrections", schema = "poco_core")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@EntityListeners(AuditingEntityListener.class)
public class TransactionCategoryCorrection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "transaction_category_correction_id")
    private Long transactionCategoryCorrectionId;

    @Column(nullable = false)
    private Long transactionId;

    private Long previousMainCategoryId;
    private Long previousSubCategoryId;

    @Column(nullable = false)
    private Long correctedMainCategoryId;
    private Long correctedSubCategoryId;

    @Column(nullable = false)
    private Long correctedByUserId;

    @Column(columnDefinition = "TEXT")
    private String correctionReason;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
