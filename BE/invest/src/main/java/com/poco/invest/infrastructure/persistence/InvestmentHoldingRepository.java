package com.poco.invest.infrastructure.persistence;

import com.poco.invest.domain.model.InvestmentHolding;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface InvestmentHoldingRepository extends JpaRepository<InvestmentHolding, Long> {
    List<InvestmentHolding> findByInvestmentAccountId(Long investmentAccountId);
    Optional<InvestmentHolding> findByInvestmentAccountIdAndEtfProductId(Long investmentAccountId, Long etfProductId);
}
