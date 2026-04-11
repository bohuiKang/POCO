package com.poco.core.account.infrastructure.persistence;

import com.poco.core.account.domain.model.PocoAccount;
import com.poco.core.account.domain.repository.PocoAccountRepository;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface JpaPocoAccountRepository extends JpaRepository<PocoAccount, Long>, PocoAccountRepository {
    List<PocoAccount> findAllByUserId(Long userId);
    boolean existsByUserIdAndBankName(Long userId, String bankName);
    Optional<PocoAccount> findByUserIdAndBankName(Long userId, String bankName);
}
