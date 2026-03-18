package com.poco.core.auth.domain.model;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Getter
@Table(name = "users")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 20, unique = true)
    private String phoneNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private OnboardingStatus onboardingStatus;

    @Column(name = "bank_user_id", unique = true)
    private Long bankUserId;

    @Column(name = "identity_verification_id", nullable = false)
    private Long identityVerificationId;

    @Column(name = "bank_account_verification_id", nullable = false)
    private Long bankAccountVerificationId;

    @Column(name = "salary_amount")
    private Long salaryAmount;

    @Column(name = "salary_day")
    private Integer salaryDay;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @Builder
    public User(String name, String phoneNumber, OnboardingStatus onboardingStatus, Long identityVerificationId, Long bankAccountVerificationId, Long bankUserId) {
        this.name = name;
        this.phoneNumber = phoneNumber;
        this.onboardingStatus = onboardingStatus;
        this.identityVerificationId = identityVerificationId;
        this.bankAccountVerificationId = bankAccountVerificationId;
        this.bankUserId = bankUserId;
    }

    public void updateInfo(String name, Long salaryAmount, Integer salaryDay) {
        if (name != null) this.name = name;
        if (salaryAmount != null) this.salaryAmount = salaryAmount;
        if (salaryDay != null) this.salaryDay = salaryDay;
    }

    public void updateOnboardingStatus(OnboardingStatus onboardingStatus) {
        if (onboardingStatus != null) {
            this.onboardingStatus = onboardingStatus;
        }
    }

    public enum OnboardingStatus {
        PENDING, CERTIFICATE_ISSUED, MYDATA_CONNECTED, COMPLETED
    }
}
