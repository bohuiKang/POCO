package com.poco.fin.categories.service;

import com.poco.fin.categories.domain.Category;
import com.poco.fin.categories.dto.CategoryResponse;
import com.poco.fin.categories.dto.CreateCategoryRequest;
import com.poco.fin.categories.dto.UpdateCategoryRequest;
import com.poco.fin.categories.repository.CategoryRepository;
import com.poco.fin.global.exception.ErrorCode;
import com.poco.fin.global.exception.FinException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RequiredArgsConstructor
@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories() {
        return categoryRepository.findAll().stream()
                .map(CategoryResponse::from)
                .toList();
    }

    @Transactional
    public CategoryResponse createCategory(CreateCategoryRequest request) {
        Category category = Category.builder()
                .categoryName(request.categoryName())
                .categoryDescription(request.categoryDescription())
                .build();
        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse updateCategory(Long categoryId, UpdateCategoryRequest request) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new FinException(ErrorCode.VALIDATION_ERROR));
        category.update(request.categoryName(), request.categoryDescription());
        return CategoryResponse.from(category);
    }
}
