package com.poco.core.transaction.infrastructure.persistence;

import com.poco.core.transaction.domain.model.TransactionCategoryCorrection;
import com.poco.core.transaction.domain.repository.TransactionCategoryCorrectionRepository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JpaTransactionCategoryCorrectionRepository 
    extends JpaRepository<TransactionCategoryCorrection, Long>, TransactionCategoryCorrectionRepository {
}
