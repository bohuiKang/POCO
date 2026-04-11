package com.poco.core.trustedbrowser.domain.repository;

import com.poco.core.trustedbrowser.domain.model.TrustedBrowser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TrustedBrowserRepository extends JpaRepository<TrustedBrowser, Long> {
    Optional<TrustedBrowser> findByUserIdAndBrowserToken(Long userId, String browserToken);
}
