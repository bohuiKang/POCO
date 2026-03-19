package com.poco.core.category.domain.repository;

import com.poco.core.category.domain.model.MainCategory;

import java.util.List;
import java.util.Optional;

public interface MainCategoryRepository {
    List<MainCategory> findAll();
    Optional<MainCategory> findById(Long id);
    MainCategory save(MainCategory mainCategory);
}
