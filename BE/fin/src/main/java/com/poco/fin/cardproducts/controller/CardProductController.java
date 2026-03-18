package com.poco.fin.cardproducts.controller;

import com.poco.fin.cardproducts.dto.CardProductResponse;
import com.poco.fin.cardproducts.dto.CreateCardProductRequest;
import com.poco.fin.cardproducts.dto.UpdateCardProductRequest;
import com.poco.fin.cardproducts.service.CardProductService;
import com.poco.fin.global.response.ApiResponse;
import com.poco.fin.global.response.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "CardProduct", description = "카드 상품 및 혜택 정보 관리 API")
@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/card-products")
public class CardProductController {

    private final CardProductService cardProductService;

    @Operation(summary = "카드 상품 목록 조회", description = "전체 카드 상품 목록을 페이징하여 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<CardProductResponse>>> getAllCardProducts(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(cardProductService.listCardProducts(status, page, size)));
    }

    @Operation(summary = "카드 상품 상세 조회", description = "ID를 통해 특정 카드 상품의 상세 정보와 혜택 목록을 조회합니다.")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CardProductResponse>> getCardProduct(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(cardProductService.getCardProduct(id)));
    }

    @Operation(summary = "신규 카드 상품 등록", description = "카드 상품 정보와 함께 혜택 목록을 일괄 등록합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<CardProductResponse>> createCardProduct(
            @Valid @RequestBody CreateCardProductRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created(cardProductService.createCardProduct(request)));
    }

    @Operation(summary = "카드 상품 정보 수정", description = "카드 상품의 설명이나 한도, 혜택 목록 등을 업데이트합니다.")
    @PatchMapping("/{id}")
    public ResponseEntity<ApiResponse<CardProductResponse>> updateCardProduct(
            @PathVariable Long id,
            @RequestBody UpdateCardProductRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(cardProductService.updateCardProduct(id, request)));
    }
}
