package com.poco.fin.categories.dto;

import com.poco.fin.categories.domain.Category;

import java.time.OffsetDateTime;

public record CategoryResponse(
        Long categoryId,
        String categoryName,
        String categoryDescription,
        String status,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public static CategoryResponse from(Category category) {
        return new CategoryResponse(
                category.getCategoryId(),
                category.getCategoryName(),
                category.getCategoryDescription(),
                category.getStatus(),
                category.getCreatedAt(),
                category.getUpdatedAt()
        );
    }
}
