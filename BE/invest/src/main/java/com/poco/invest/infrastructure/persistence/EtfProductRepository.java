package com.poco.invest.infrastructure.persistence;

import com.poco.invest.domain.model.EtfProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface EtfProductRepository extends JpaRepository<EtfProduct, Long> {
    Optional<EtfProduct> findByTicker(String ticker);
}
