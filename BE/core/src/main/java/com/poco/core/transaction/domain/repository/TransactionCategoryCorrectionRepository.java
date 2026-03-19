package com.poco.core.transaction.domain.repository;

import com.poco.core.transaction.domain.model.TransactionCategoryCorrection;
import java.util.Optional;

public interface TransactionCategoryCorrectionRepository {
    Optional<TransactionCategoryCorrection> findById(Long id);
    TransactionCategoryCorrection save(TransactionCategoryCorrection correction);
}
