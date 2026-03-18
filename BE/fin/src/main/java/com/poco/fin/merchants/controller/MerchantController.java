package com.poco.fin.merchants.controller;

import com.poco.fin.global.response.ApiResponse;
import com.poco.fin.merchants.dto.CreateMerchantRequest;
import com.poco.fin.merchants.dto.MerchantResponse;
import com.poco.fin.merchants.dto.UpdateMerchantRequest;
import com.poco.fin.merchants.service.MerchantService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Merchant", description = "가맹점(상점) 정보 관리 API")
@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/merchants")
public class MerchantController {

    private final MerchantService merchantService;

    @Operation(summary = "가맹점 전체 목록 조회", description = "시스템에 등록된 모든 가맹점 정보를 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<MerchantResponse>>> getAllMerchants(
            @RequestParam(required = false) Long categoryId) {
        return ResponseEntity.ok(ApiResponse.ok(merchantService.listMerchants(categoryId)));
    }

    @Operation(summary = "가맹점 상세 조회", description = "가맹점 ID를 기준으로 특정 가맹점의 상세 정보를 조회합니다.")
    @GetMapping("/{merchantId}")
    public ResponseEntity<ApiResponse<MerchantResponse>> getMerchant(@PathVariable Long merchantId) {
        return ResponseEntity.ok(ApiResponse.ok(merchantService.getMerchant(merchantId)));
    }

    @Operation(summary = "신규 가맹점 등록", description = "카테고리 ID와 이름을 입력받아 새로운 가맹점을 생성합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<MerchantResponse>> createMerchant(
            @Valid @RequestBody CreateMerchantRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created(merchantService.createMerchant(request)));
    }

    @Operation(summary = "가맹점 정보 수정", description = "기존 가맹점의 이름이나 카테고리 정보를 업데이트합니다.")
    @PatchMapping("/{merchantId}")
    public ResponseEntity<ApiResponse<MerchantResponse>> updateMerchant(
            @PathVariable Long merchantId,
            @Valid @RequestBody UpdateMerchantRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(merchantService.updateMerchant(merchantId, request)));
    }
}
