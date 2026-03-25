package com.poco.core.account.domain.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "accounts", schema = "poco_core")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@EntityListeners(AuditingEntityListener.class)
public class PocoAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "account_id")
    private Long accountId;

    @Column(nullable = false)
    private Long userId;            // FK → poco_core.users.user_id

    @Column(length = 10)
    private String bankCode;        // 은행 코드

    @Column(nullable = false, length = 100)
    private String bankName;

    @Column(nullable = false, length = 100)
    private String accountName;     // 계좌명 (카테고리 역할)

    @Column(length = 30)
    private String accountNo;       // 계좌번호

    @Column(precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal accountBalance = BigDecimal.ZERO;  // 잔액

    @Column(name = "main_category_id")
    private Long mainCategoryId;    // 향후 AI 분류 결과 저장

    @Column(nullable = false)
    @Builder.Default
    private Boolean isPrimary = false;  // 주거래 계좌 여부

    @Column(nullable = false)
    @Builder.Default
    private Boolean isSalaryAccount = false;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "ACTIVE";

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public void markAsPrimary() {
        this.isPrimary = true;
    }

    public void markAsNonPrimary() {
        this.isPrimary = false;
    }

    public void updateBalance(BigDecimal balance) {
        this.accountBalance = balance;
    }

    public void updateAccountInfo(String accountNo, String bankCode) {
        if (this.accountNo == null || this.accountNo.isEmpty()) {
            this.accountNo = accountNo;
        }
        if (this.bankCode == null || this.bankCode.isEmpty()) {
            this.bankCode = bankCode;
        }
    }

    public void assignCategory(Long categoryId) {
        this.mainCategoryId = categoryId;
    }
}
