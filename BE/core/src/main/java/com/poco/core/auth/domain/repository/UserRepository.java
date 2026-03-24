package com.poco.core.auth.domain.repository;

import com.poco.core.auth.domain.model.User;

import java.util.Optional;

public interface UserRepository {
    User save(User user);
    Optional<User> findById(Long id);
    Optional<User> findByBankUserId(Long bankUserId);
    Optional<User> findByBankAccountVerificationId(Long bankAccountVerificationId);
    Optional<User> findByIdentityVerificationId(Long identityVerificationId);
    boolean existsByPhoneNumber(String phoneNumber);
    Optional<User> findByPhoneNumber(String phoneNumber);
}
