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
import com.poco.core.global.response.PaginationResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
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

    public PaginationResponse<MainCategoryResponse> getMainCategories(Pageable pageable) {
        List<MainCategory> mains = mainCategoryRepository.findAll();
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), mains.size());
        
        List<MainCategoryResponse> items = mains.subList(Math.max(0, Math.min(start, mains.size())), end).stream()
                .map(main -> MainCategoryResponse.builder()
                        .mainCategoryId(main.getMainCategoryId())
                        .categoryName(main.getCategoryName())
                        .description(main.getDescription())
                        .build())
                .collect(Collectors.toList());
        
        return PaginationResponse.of(items, pageable, mains.size());
    }

    public List<MainCategoryResponse> getMainCategories() {
        return mainCategoryRepository.findAll().stream()
                .map(main -> MainCategoryResponse.builder()
                        .mainCategoryId(main.getMainCategoryId())
                        .categoryName(main.getCategoryName())
                        .description(main.getDescription())
                        .build())
                .collect(Collectors.toList());
    }

    public PaginationResponse<SubCategoryResponse> getSubCategories(Long mainCategoryId, Pageable pageable) {
        // 메인 카테고리 존재 확인
        mainCategoryRepository.findById(mainCategoryId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));

        List<SubCategory> subs = subCategoryRepository.findAllByMainCategoryMainCategoryId(mainCategoryId);
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), subs.size());
        
        List<SubCategoryResponse> items = subs.subList(Math.max(0, Math.min(start, subs.size())), end).stream()
                .map(sub -> SubCategoryResponse.builder()
                        .subCategoryId(sub.getSubCategoryId())
                        .categoryName(sub.getCategoryName())
                        .description(sub.getDescription())
                        .build())
                .collect(Collectors.toList());
        
        return PaginationResponse.of(items, pageable, subs.size());
    }

    public List<SubCategoryResponse> getSubCategories(Long mainCategoryId) {
        // 메인 카테고리 존재 확인
        mainCategoryRepository.findById(mainCategoryId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));

        return subCategoryRepository.findAllByMainCategoryMainCategoryId(mainCategoryId).stream()
                .map(sub -> SubCategoryResponse.builder()
                        .subCategoryId(sub.getSubCategoryId())
                        .categoryName(sub.getCategoryName())
                        .description(sub.getDescription())
                        .build())
                .collect(Collectors.toList());
    }

    public PaginationResponse<TransactionCategoryResponse> getTransactionCategories(Pageable pageable) {
        List<SubCategory> allSubs = subCategoryRepository.findAll();
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), allSubs.size());
        
        List<TransactionCategoryResponse> items = allSubs.subList(Math.max(0, Math.min(start, allSubs.size())), end).stream()
                .map(sub -> TransactionCategoryResponse.builder()
                        .transactionCategoryId(sub.getSubCategoryId())
                        .categoryName(sub.getCategoryName())
                        .mainCategoryId(sub.getMainCategory().getMainCategoryId())
                        .build())
                .collect(Collectors.toList());
        
        return PaginationResponse.of(items, pageable, allSubs.size());
    }

    public TransactionCategoryResponse getTransactionCategoryById(Long transactionCategoryId) {
        SubCategory sub = subCategoryRepository.findById(transactionCategoryId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));
        return TransactionCategoryResponse.builder()
                .transactionCategoryId(sub.getSubCategoryId())
                .categoryName(sub.getCategoryName())
                .mainCategoryId(sub.getMainCategory().getMainCategoryId())
                .build();
    }
}
