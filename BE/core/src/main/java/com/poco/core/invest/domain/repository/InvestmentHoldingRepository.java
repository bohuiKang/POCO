package com.poco.core.invest.domain.repository;

import com.poco.core.invest.domain.model.InvestmentHolding;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface InvestmentHoldingRepository extends JpaRepository<InvestmentHolding, Long> {
    List<InvestmentHolding> findAllByInvestmentAccountId(Long investmentAccountId);
    Optional<InvestmentHolding> findByInvestmentAccountIdAndEtfProductEtfProductId(Long investmentAccountId, Long etfProductId);
}
