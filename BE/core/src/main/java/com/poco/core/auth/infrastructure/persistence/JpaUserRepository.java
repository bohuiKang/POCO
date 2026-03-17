package com.poco.core.auth.infrastructure.persistence;

import com.poco.core.auth.domain.model.User;
import com.poco.core.auth.domain.repository.UserRepository;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JpaUserRepository extends JpaRepository<User, Long>, UserRepository {
}
