package com.poco.core.auth.domain.repository;

import com.poco.core.auth.domain.model.IdentityVerification;

import java.util.Optional;

public interface IdentityVerificationRepository {
    IdentityVerification save(IdentityVerification identityVerification);
    Optional<IdentityVerification> findById(Long id);
    boolean existsByNameAndPhoneNumberAndVerificationStatus(String name, String phoneNumber, IdentityVerification.VerificationStatus status);
}
