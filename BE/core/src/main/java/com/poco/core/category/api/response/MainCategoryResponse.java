package com.poco.core.category.api.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class MainCategoryResponse {
    private Long mainCategoryId;
    private String categoryName;
    private String description;
}
