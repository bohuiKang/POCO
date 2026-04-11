package com.poco.core.category.infrastructure.persistence;

import com.poco.core.category.domain.model.SubCategory;
import com.poco.core.category.domain.repository.SubCategoryRepository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JpaSubCategoryRepository extends SubCategoryRepository, JpaRepository<SubCategory, Long> {
    @Override
    List<SubCategory> findAllByMainCategoryMainCategoryId(Long mainCategoryId);
}
