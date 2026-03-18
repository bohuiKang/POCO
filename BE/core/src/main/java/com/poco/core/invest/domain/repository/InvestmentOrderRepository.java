package com.poco.core.invest.domain.repository;

import com.poco.core.invest.domain.model.InvestmentOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InvestmentOrderRepository extends JpaRepository<InvestmentOrder, Long> {
    List<InvestmentOrder> findAllByInvestmentAccountIdOrderByOrderedAtDesc(Long investmentAccountId);
}
