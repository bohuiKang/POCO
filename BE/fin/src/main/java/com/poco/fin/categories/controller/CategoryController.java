package com.poco.fin.categories.controller;

import com.poco.fin.categories.dto.CategoryResponse;
import com.poco.fin.categories.dto.CreateCategoryRequest;
import com.poco.fin.categories.dto.UpdateCategoryRequest;
import com.poco.fin.categories.service.CategoryService;
import com.poco.fin.global.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Category", description = "금융 거래 표준 카테고리 관리 API")
@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryService categoryService;

    @Operation(summary = "카테고리 목록 조회", description = "모든 금융 거래 카테고리 목록을 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getAllCategories() {
        return ResponseEntity.ok(ApiResponse.ok(categoryService.listCategories()));
    }

    @Operation(summary = "신규 카테고리 등록", description = "새로운 금융 거래용 카테고리를 시스템에 등록합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(
            @Valid @RequestBody CreateCategoryRequest request) {
        CategoryResponse response = categoryService.createCategory(request);
        return ResponseEntity.status(201).body(ApiResponse.created(response));
    }

    @Operation(summary = "카테고리 정보 수정", description = "기존 카테고리의 이름이나 코드 등 정보를 업데이트합니다.")
    @PatchMapping("/{categoryId}")
    public ResponseEntity<ApiResponse<CategoryResponse>> updateCategory(
            @PathVariable Long categoryId,
            @Valid @RequestBody UpdateCategoryRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(categoryService.updateCategory(categoryId, request)));
    }
}
