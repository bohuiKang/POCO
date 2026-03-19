package com.poco.core.category.api.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class TransactionCategoryResponse {
    private Long transactionCategoryId; // Map from SubCategory.id
    private String categoryName;        // Map from SubCategory.categoryName
    private Long mainCategoryId;        // Map from SubCategory.mainCategory.id
}
