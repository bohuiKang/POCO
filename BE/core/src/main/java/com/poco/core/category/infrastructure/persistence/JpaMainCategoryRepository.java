package com.poco.core.category.infrastructure.persistence;

import com.poco.core.category.domain.model.MainCategory;
import com.poco.core.category.domain.repository.MainCategoryRepository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JpaMainCategoryRepository extends MainCategoryRepository, JpaRepository<MainCategory, Long> {
}
