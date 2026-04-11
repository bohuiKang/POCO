package com.poco.invest.infrastructure.persistence;

import com.poco.invest.domain.model.InvestmentOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InvestmentOrderRepository extends JpaRepository<InvestmentOrder, Long> {
    List<InvestmentOrder> findByInvestmentAccountIdOrderByOrderedAtDesc(Long investmentAccountId);
}
