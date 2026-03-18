package com.poco.core.invest.domain.repository;

import com.poco.core.invest.domain.model.InvestmentAccountConnection;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InvestmentAccountConnectionRepository extends JpaRepository<InvestmentAccountConnection, Long> {
    List<InvestmentAccountConnection> findAllByUserId(Long userId);
}
