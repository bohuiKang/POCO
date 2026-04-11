package com.poco.invest.infrastructure.persistence;

import com.poco.invest.domain.model.InvestmentAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

public interface InvestmentAccountRepository extends JpaRepository<InvestmentAccount, Long> {
    List<InvestmentAccount> findByInvestmentUserId(Long investmentUserId);
    Optional<InvestmentAccount> findFirstByInvestmentUserId(Long investmentUserId);
    boolean existsByInvestmentUserId(Long investmentUserId);

    @Modifying
    @Transactional
    @Query("UPDATE InvestmentAccount a SET a.accountNo = :accountNo, a.accountName = :accountName, a.finAccountNo = :finAccountNo WHERE a.investmentUser.id = :userId")
    int updateAccountInfoByUserId(@Param("userId") Long userId,
                                  @Param("accountNo") String accountNo,
                                  @Param("accountName") String accountName,
                                  @Param("finAccountNo") String finAccountNo);
}
