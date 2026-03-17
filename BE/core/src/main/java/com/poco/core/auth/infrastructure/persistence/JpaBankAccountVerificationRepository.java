package com.poco.core.auth.infrastructure.persistence;

import com.poco.core.auth.domain.model.BankAccountVerification;
import com.poco.core.auth.domain.repository.BankAccountVerificationRepository;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JpaBankAccountVerificationRepository extends JpaRepository<BankAccountVerification, Long>, BankAccountVerificationRepository {
}
