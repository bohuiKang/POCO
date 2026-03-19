package com.poco.invest.infrastructure.persistence;

import com.poco.invest.domain.model.InvestmentAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InvestmentAccountRepository extends JpaRepository<InvestmentAccount, Long> {
    List<InvestmentAccount> findByInvestmentUserId(Long investmentUserId);
}
