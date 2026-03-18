package com.poco.fin.accounts.repository;

import com.poco.fin.accounts.domain.AccountTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;

public interface AccountTransactionRepository extends JpaRepository<AccountTransaction, Long> {

    Page<AccountTransaction> findByAccountIdAndTransactionDateBetweenOrderByTransactionDateDescTransactionTimeDesc(
            Long accountId, LocalDate from, LocalDate to, Pageable pageable);
}
