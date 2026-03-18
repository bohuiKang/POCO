package com.poco.core.category.api.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class TransactionCategoryResponse {
    private Long mainCategoryId;
    private String mainCategoryName;
    private List<SubCategoryInfo> subCategories;

    @Getter
    @Builder
    public static class SubCategoryInfo {
        private Long subCategoryId;
        private String subCategoryName;
    }
}
