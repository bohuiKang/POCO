package com.poco.core.invest.domain.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EtfPriceHistoryRepository extends JpaRepository<EtfPriceHistory, Long> {
    List<EtfPriceHistory> findAllByEtfProductEtfProductIdOrderByPriceDateDesc(Long etfProductId);
}
