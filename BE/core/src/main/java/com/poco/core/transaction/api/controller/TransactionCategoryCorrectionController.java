package com.poco.core.transaction.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.security.LoginUser;
import com.poco.core.transaction.api.request.TransactionCategoryCorrectionRequest;
import com.poco.core.transaction.api.response.TransactionCategoryCorrectionResponse;
import com.poco.core.transaction.application.service.TransactionService;
import com.poco.core.transaction.domain.model.TransactionCategoryCorrection;
import com.poco.core.transaction.domain.repository.TransactionCategoryCorrectionRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;

@Tag(name = "Transaction Correction", description = "거래 분류 수정 API")
@RestController
@RequestMapping("/api/v1/transaction-category-corrections")
@RequiredArgsConstructor
public class TransactionCategoryCorrectionController {

    private final TransactionService transactionService;
    private final com.poco.core.transaction.domain.repository.TransactionCategoryCorrectionRepository correctionRepository;

    @Operation(summary = "거래 분류 수정 요청", description = "특정 거래의 카테고리를 수정하고 이력을 남깁니다.")
    @PostMapping
    public ResponseEntity<BaseResponse<TransactionCategoryCorrectionResponse>> correctTransactionCategory(
            @LoginUser Long userId,
            @RequestBody TransactionCategoryCorrectionRequest request) {
        TransactionCategoryCorrection correction = transactionService.correctTransactionCategory(userId, request);
        TransactionCategoryCorrectionResponse response = TransactionCategoryCorrectionResponse.from(correction);
        
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(correction.getTransactionCategoryCorrectionId())
                .toUri();
        
        return ResponseEntity.created(location).body(BaseResponse.ok(response));
    }

    @Operation(summary = "거래 분류 수정 상세 조회", description = "특정 분류 수정 요청의 상세 내역을 조회합니다.")
    @GetMapping("/{transactionCategoryCorrectionId}")
    public BaseResponse<TransactionCategoryCorrectionResponse> getCorrectionDetail(
            @PathVariable Long transactionCategoryCorrectionId) {
        TransactionCategoryCorrection correction = correctionRepository.findById(transactionCategoryCorrectionId)
                .orElseThrow(() -> new com.poco.core.global.exception.CustomException(com.poco.core.global.exception.ErrorCode.DATA_NOT_FOUND));
        return BaseResponse.ok(TransactionCategoryCorrectionResponse.from(correction));
    }
}
