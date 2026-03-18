package com.poco.core.category.api.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SubCategoryResponse {
    private Long subCategoryId;
    private String categoryName;
    private String description;
}
