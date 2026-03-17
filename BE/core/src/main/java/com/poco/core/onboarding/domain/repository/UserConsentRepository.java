package com.poco.core.onboarding.domain.repository;

import com.poco.core.onboarding.domain.model.UserConsent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserConsentRepository extends JpaRepository<UserConsent, Long> {
    List<UserConsent> findAllByUserId(Long userId);
    Optional<UserConsent> findByUserIdAndConsentType(Long userId, String consentType);
}
