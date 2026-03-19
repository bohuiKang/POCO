package com.poco.core.invest.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.invest.api.response.EtfPriceResponse;
import com.poco.core.invest.api.response.EtfProductResponse;
import com.poco.core.invest.application.service.InvestmentOrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Invest Product ✨", description = "ETF 상품 및 시세 조회 API")
@RestController
@RequestMapping("/api/v1/etf-products")
@RequiredArgsConstructor
public class InvestProductController {

    private final InvestmentOrderService investmentOrderService;

    @Operation(summary = "ETF 상품 목록 조회 ✨", description = "시스템에서 지원하는 ETF 상품 목록을 조회합니다.")
    @GetMapping
    public BaseResponse<PaginationResponse<EtfProductResponse>> getEtfProducts(
            @RequestParam(required = false) String keyword,
            Pageable pageable) {
        return BaseResponse.ok(investmentOrderService.getEtfProducts(keyword, pageable));
    }

    @Operation(summary = "ETF 상품 랜덤 추천 ✨", description = "ETF 상품 풀에서 랜덤하게 추천 목록을 가져옵니다.")
    @GetMapping("/recommend")
    public BaseResponse<java.util.List<EtfProductResponse>> getRecommendedProducts(
            @RequestParam(defaultValue = "1") int limit) {
        return BaseResponse.ok(investmentOrderService.getRecommendedEtfProducts(limit));
    }

    @Operation(summary = "ETF 상품 상세 조회 ✨", description = "특정 ETF 상품의 상세 지표 및 현재가를 조회합니다.")
    @GetMapping("/{etfProductId}")
    public BaseResponse<EtfProductResponse> getEtfProduct(@PathVariable Long etfProductId) {
        return BaseResponse.ok(investmentOrderService.getEtfProduct(etfProductId));
    }

    @Operation(summary = "ETF 가격 이력 조회 ✨", description = "특정 ETF 상품의 과거 가격 변동 이력을 조회합니다.")
    @GetMapping("/{etfProductId}/prices")
    public BaseResponse<EtfPriceResponse> getPriceHistory(
            @PathVariable Long etfProductId,
            @RequestParam(defaultValue = "30") int limit) {
        return BaseResponse.ok(investmentOrderService.getPriceHistory(etfProductId, limit));
    }
}
