package com.poco.core.account.infrastructure.persistence;

import com.poco.core.account.domain.model.PocoAccount;
import com.poco.core.account.domain.repository.PocoAccountRepository;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JpaPocoAccountRepository extends JpaRepository<PocoAccount, Long>, PocoAccountRepository {
    List<PocoAccount> findAllByUserId(Long userId);
    boolean existsByUserIdAndBankName(Long userId, String bankName);
}
