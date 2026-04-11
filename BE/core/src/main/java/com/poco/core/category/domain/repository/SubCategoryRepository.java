package com.poco.core.category.domain.repository;

import com.poco.core.category.domain.model.SubCategory;

import java.util.List;
import java.util.Optional;

public interface SubCategoryRepository {
    List<SubCategory> findAllByMainCategoryMainCategoryId(Long mainCategoryId);
    List<SubCategory> findAll();
    Optional<SubCategory> findById(Long id);
    SubCategory save(SubCategory subCategory);
    Optional<SubCategory> findByCategoryName(String categoryName);
}
