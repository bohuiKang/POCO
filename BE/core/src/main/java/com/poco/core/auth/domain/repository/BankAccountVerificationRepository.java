package com.poco.core.auth.domain.repository;

import com.poco.core.auth.domain.model.BankAccountVerification;

import java.util.Optional;

public interface BankAccountVerificationRepository {
    BankAccountVerification save(BankAccountVerification bankAccountVerification);
    Optional<BankAccountVerification> findById(Long id);
    boolean existsByIdentityVerificationIdAndVerificationStatus(Long identityVerificationId, BankAccountVerification.VerificationStatus status);

    // JPA 쿼리 메서드 명명 규칙에 맞춰 수정 (bankAccountVerificationId 필드 대응)
    boolean existsByBankAccountVerificationIdAndVerificationStatus(Long bankAccountVerificationId, BankAccountVerification.VerificationStatus status);
}
