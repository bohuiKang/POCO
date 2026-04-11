package com.poco.core.account.domain.repository;

import com.poco.core.account.domain.model.Account;

import java.util.List;
import java.util.Optional;

public interface AccountRepository {
    Account save(Account account);
    Account saveAndFlush(Account account);
    Optional<Account> findById(Long accountId);
    Optional<Account> findByFinAccountId(Long finAccountId);
    Optional<Account> findByFinAccountIdAndBankUserId(Long finAccountId, Long bankUserId);
    List<Account> findAllByBankUserId(Long bankUserId);
    boolean existsByBankUserIdAndAccountNo(Long bankUserId, String accountNo);
    Optional<Account> findFirstByBankUserIdAndBankCode(Long bankUserId, String bankCode);
}
