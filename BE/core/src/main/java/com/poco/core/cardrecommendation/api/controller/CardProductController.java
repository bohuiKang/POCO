package com.poco.core.cardrecommendation.api.controller;

import com.poco.core.cardrecommendation.api.response.CardBenefitResponse;
import com.poco.core.cardrecommendation.api.response.CardProductDetailResponse;
import com.poco.core.cardrecommendation.api.response.CardProductSummaryResponse;
import com.poco.core.cardrecommendation.application.service.CardRecommendationService;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.response.PaginationResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Card Product", description = "카드 상품 및 혜택 조회 API")
@RestController
@RequestMapping("/api/v1/card-products")
@RequiredArgsConstructor
public class CardProductController {

    private final CardRecommendationService cardRecommendationService;

    @Operation(summary = "카드 상품 목록 조회", description = "시스템 내 보관 중인 전체 카드 상품 목록을 조회합니다.")
    @GetMapping
    public BaseResponse<PaginationResponse<CardProductSummaryResponse>> getCardProducts(
            @RequestParam(required = false) String categoryName,
            Pageable pageable) {
        return BaseResponse.ok(cardRecommendationService.getCardProducts(categoryName, pageable));
    }

    @Operation(summary = "카드 상품 상세 조회", description = "특정 카드 상품의 기본 상세 정보를 조회합니다.")
    @GetMapping("/{cardProductId}")
    public BaseResponse<CardProductDetailResponse> getCardProduct(@PathVariable Long cardProductId) {
        return BaseResponse.ok(cardRecommendationService.getCardProduct(cardProductId));
    }

    @Operation(summary = "카드 상품 혜택 목록 조회", description = "특정 카드 상품이 제공하는 카테고리별 혜택 상세 목록을 조회합니다.")
    @GetMapping("/{cardProductId}/benefits")
    public BaseResponse<List<CardBenefitResponse>> getCardBenefits(@PathVariable Long cardProductId) {
        return BaseResponse.ok(cardRecommendationService.getCardBenefits(cardProductId));
    }
}
