package com.poco.fin.merchants.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.OffsetDateTime;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
@Entity
@Table(name = "merchants", schema = "bank_ledger")
public class Merchant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "merchant_id")
    private Long merchantId;

    @Column(name = "category_id", nullable = false)
    private Long categoryId;

    @Column(name = "merchant_name", nullable = false, length = 150)
    private String merchantName;

    @Column(nullable = false, length = 30)
    private String status;

    @Column(name = "business_registration_no", length = 30)
    private String businessRegistrationNo;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @Builder
    private Merchant(Long merchantId, Long categoryId, String merchantName, String businessRegistrationNo) {
        this.merchantId = merchantId;
        this.categoryId = categoryId;
        this.merchantName = merchantName;
        this.businessRegistrationNo = businessRegistrationNo;
        this.status = "ACTIVE";
    }

    public void update(Long categoryId, String merchantName) {
        this.categoryId = categoryId;
        this.merchantName = merchantName;
    }
}
