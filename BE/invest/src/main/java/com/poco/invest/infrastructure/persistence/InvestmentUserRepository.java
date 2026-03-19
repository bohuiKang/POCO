package com.poco.invest.infrastructure.persistence;

import com.poco.invest.domain.model.InvestmentUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface InvestmentUserRepository extends JpaRepository<InvestmentUser, Long> {
    Optional<InvestmentUser> findByPocoUserId(Long pocoUserId);
}
