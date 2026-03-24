package com.poco.core.account.domain.repository;

import com.poco.core.account.domain.model.PocoAccount;
import java.util.List;

public interface PocoAccountRepository {
    PocoAccount save(PocoAccount account);
    PocoAccount saveAndFlush(PocoAccount account);
    List<PocoAccount> findAllByUserId(Long userId);
    boolean existsByUserIdAndBankName(Long userId, String bankName);
}
