package com.poco.invest.infrastructure.persistence;

import com.poco.invest.domain.model.InvestmentAccountConnection;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface InvestmentAccountConnectionRepository extends JpaRepository<InvestmentAccountConnection, Long> {
    Optional<InvestmentAccountConnection> findByInvestmentUserId(Long investmentUserId);
}
