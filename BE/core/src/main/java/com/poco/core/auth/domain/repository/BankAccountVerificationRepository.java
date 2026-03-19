package com.poco.core.auth.domain.repository;

import com.poco.core.auth.domain.model.BankAccountVerification;

import java.util.Optional;

public interface BankAccountVerificationRepository {
    BankAccountVerification save(BankAccountVerification bankAccountVerification);
    Optional<BankAccountVerification> findById(Long id);
    boolean existsByIdentityVerificationIdAndVerificationStatus(Long identityVerificationId, BankAccountVerification.VerificationStatus status);
    boolean existsByIdAndVerificationStatus(Long id, BankAccountVerification.VerificationStatus status);
}
