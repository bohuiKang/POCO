package com.poco.core.category.application.service;

import com.poco.core.category.api.response.MainCategoryResponse;
import com.poco.core.category.api.response.SubCategoryResponse;
import com.poco.core.category.api.response.TransactionCategoryResponse;
import com.poco.core.category.domain.model.MainCategory;
import com.poco.core.category.domain.model.SubCategory;
import com.poco.core.category.domain.repository.MainCategoryRepository;
import com.poco.core.category.domain.repository.SubCategoryRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class CategoryService {

    private final MainCategoryRepository mainCategoryRepository;
    private final SubCategoryRepository subCategoryRepository;

    public List<MainCategoryResponse> getMainCategories() {
        return mainCategoryRepository.findAll().stream()
                .map(main -> MainCategoryResponse.builder()
                        .mainCategoryId(main.getId())
                        .categoryName(main.getCategoryName())
                        .description(main.getDescription())
                        .build())
                .collect(Collectors.toList());
    }

    public List<SubCategoryResponse> getSubCategories(Long mainCategoryId) {
        // 메인 카테고리 존재 확인
        mainCategoryRepository.findById(mainCategoryId)
                .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));

        return subCategoryRepository.findAllByMainCategoryId(mainCategoryId).stream()
                .map(sub -> SubCategoryResponse.builder()
                        .subCategoryId(sub.getId())
                        .categoryName(sub.getCategoryName())
                        .description(sub.getDescription())
                        .build())
                .collect(Collectors.toList());
    }

    public List<TransactionCategoryResponse> getTransactionCategories(Long mainCategoryId) {
        if (mainCategoryId != null) {
            MainCategory main = mainCategoryRepository.findById(mainCategoryId)
                    .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));
            return List.of(convertToTransactionCategoryResponse(main));
        }

        return mainCategoryRepository.findAll().stream()
                .map(this::convertToTransactionCategoryResponse)
                .collect(Collectors.toList());
    }

    public TransactionCategoryResponse getTransactionCategoryById(Long mainCategoryId) {
        MainCategory main = mainCategoryRepository.findById(mainCategoryId)
                .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));
        return convertToTransactionCategoryResponse(main);
    }

    private TransactionCategoryResponse convertToTransactionCategoryResponse(MainCategory main) {
        List<TransactionCategoryResponse.SubCategoryInfo> subInfos = main.getSubCategories().stream()
                .map(sub -> TransactionCategoryResponse.SubCategoryInfo.builder()
                        .subCategoryId(sub.getId())
                        .subCategoryName(sub.getCategoryName())
                        .build())
                .collect(Collectors.toList());

        return TransactionCategoryResponse.builder()
                .mainCategoryId(main.getId())
                .mainCategoryName(main.getCategoryName())
                .subCategories(subInfos)
                .build();
    }
}
