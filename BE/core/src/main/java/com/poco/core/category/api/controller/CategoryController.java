package com.poco.core.category.api.controller;

import com.poco.core.category.api.response.MainCategoryResponse;
import com.poco.core.category.api.response.SubCategoryResponse;
import com.poco.core.category.api.response.TransactionCategoryResponse;
import com.poco.core.category.application.service.CategoryService;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.response.PaginationResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Category", description = "카테고리 관리 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @Operation(summary = "메인 카테고리 목록 조회", description = "예산 및 거래 분류에 사용하는 모든 메인 카테고리 목록을 조회합니다.")
    @GetMapping("/main-categories")
    public BaseResponse<PaginationResponse<MainCategoryResponse>> getMainCategories(Pageable pageable) {
        return BaseResponse.ok(categoryService.getMainCategories(pageable));
    }

    @Operation(summary = "서브 카테고리 목록 조회", description = "특정 메인 카테고리에 속한 서브 카테고리 목록을 조회합니다.")
    @GetMapping("/main-categories/{mainCategoryId}/sub-categories")
    public BaseResponse<PaginationResponse<SubCategoryResponse>> getSubCategories(
            @PathVariable Long mainCategoryId,
            Pageable pageable) {
        return BaseResponse.ok(categoryService.getSubCategories(mainCategoryId, pageable));
    }

    @Operation(summary = "거래 분류 카테고리 목록 조회", description = "거래 분류에 사용할 메인/서브 카테고리 계층 목록을 조회합니다.")
    @GetMapping("/transaction-categories")
    public BaseResponse<PaginationResponse<TransactionCategoryResponse>> getTransactionCategories(
            Pageable pageable) {
        return BaseResponse.ok(categoryService.getTransactionCategories(pageable));
    }

    @Operation(summary = "거래 분류 카테고리 상세 조회", description = "특정 거래 카테고리의 상세 정보를 조회합니다.")
    @GetMapping("/transaction-categories/{transactionCategoryId}")
    public BaseResponse<TransactionCategoryResponse> getTransactionCategoryById(
            @PathVariable Long transactionCategoryId) {
        return BaseResponse.ok(categoryService.getTransactionCategoryById(transactionCategoryId));
    }
}
