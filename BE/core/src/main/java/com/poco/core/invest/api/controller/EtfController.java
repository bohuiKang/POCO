package com.poco.core.invest.api.controller;

import com.poco.core.invest.api.response.EtfProductResponse;
import com.poco.core.invest.application.service.EtfService;
import com.poco.core.global.response.BaseResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Invest ETF", description = "ETF 상품 관리 API")
@RestController
@RequestMapping("/api/v1/etf-products")
@RequiredArgsConstructor
public class EtfController {

    private final EtfService etfService;

    @Operation(summary = "ETF 상품 목록 조회", description = "ETF 탐색 화면에 사용할 ETF 목록을 조회합니다.")
    @GetMapping
    public BaseResponse<List<EtfProductResponse>> getAllEtfProducts() {
        return BaseResponse.ok(etfService.getAllEtfProducts());
    }

    @Operation(summary = "ETF 상품 상세 조회", description = "특정 ETF의 상세 정보와 현재 가격 요약을 조회합니다.")
    @GetMapping("/{etfProductId}")
    public BaseResponse<EtfProductResponse> getEtfProductDetail(@PathVariable Long etfProductId) {
        return BaseResponse.ok(etfService.getEtfProductDetail(etfProductId));
    }

    @Operation(summary = "ETF 가격 이력 조회", description = "특정 ETF의 가격 이력을 조회합니다.")
    @GetMapping("/{etfProductId}/prices")
    public BaseResponse<List<com.poco.core.invest.api.response.EtfPriceResponse>> getEtfPriceHistory(@PathVariable Long etfProductId) {
        return BaseResponse.ok(etfService.getEtfPriceHistory(etfProductId));
    }
}
