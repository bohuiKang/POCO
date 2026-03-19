package com.poco.core.mydata.domain.model;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MyDataConnectionRepository extends JpaRepository<MyDataConnection, Long> {
    Optional<MyDataConnection> findByBankUserId(Long bankUserId);
    List<MyDataConnection> findAllByBankUserId(Long bankUserId);
    Optional<MyDataConnection> findByBankUserIdAndInstitutionId(Long bankUserId, String institutionId);
}
