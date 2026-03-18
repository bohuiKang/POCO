package com.poco.fin.accountauths.repository;

import com.poco.fin.accountauths.domain.AccountAuth;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountAuthRepository extends JpaRepository<AccountAuth, Long> {
}
