package com.poco.invest.infrastructure.persistence;

import com.poco.invest.domain.model.EtfPriceHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface EtfPriceHistoryRepository extends JpaRepository<EtfPriceHistory, Long> {
    List<EtfPriceHistory> findByEtfProductIdOrderByPriceDateDesc(Long etfProductId, Pageable pageable);
}
