package com.poco.core.auth.infrastructure.persistence;

import com.poco.core.auth.domain.model.IdentityVerification;
import com.poco.core.auth.domain.repository.IdentityVerificationRepository;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JpaIdentityVerificationRepository extends JpaRepository<IdentityVerification, Long>, IdentityVerificationRepository {
}
