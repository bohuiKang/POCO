package com.poco.core.account.infrastructure.persistence;

import com.poco.core.account.domain.model.Account;
import com.poco.core.account.domain.repository.AccountRepository;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface JpaAccountRepository extends JpaRepository<Account, Long>, AccountRepository {
    @Override
    Optional<Account> findByFinAccountId(Long finAccountId);

    @Override
    Optional<Account> findByFinAccountIdAndBankUserId(Long finAccountId, Long bankUserId);
    
    @Override
    List<Account> findAllByBankUserId(Long bankUserId);

    @Override
    boolean existsByBankUserIdAndAccountNo(Long bankUserId, String accountNo);

    @Override
    Optional<Account> findFirstByBankUserIdAndBankCode(Long bankUserId, String bankCode);
}
