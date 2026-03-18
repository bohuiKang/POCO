package com.poco.core.transaction.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.transaction.api.request.TransactionCategoryCorrectionRequest;
import com.poco.core.transaction.application.service.TransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Transaction Correction", description = "거래 분류 수정 API")
@RestController
@RequestMapping("/api/v1/transaction-category-corrections")
@RequiredArgsConstructor
public class TransactionCategoryCorrectionController {

    private final TransactionService transactionService;
    private final com.poco.core.transaction.domain.repository.TransactionCategoryCorrectionRepository correctionRepository;

    @Operation(summary = "거래 분류 수정 요청", description = "특정 거래의 카테고리를 수정하고 이력을 남깁니다.")
    @PostMapping
    public BaseResponse<Void> correctTransactionCategory(
            @RequestBody TransactionCategoryCorrectionRequest request) {
        // TODO: Security context에서 userId 추출 필요, 현재는 request나 임시 ID 사용 고려
        Long tempUserId = 1L; 
        transactionService.correctTransactionCategory(tempUserId, request);
        return BaseResponse.ok();
    }

    @Operation(summary = "거래 분류 수정 상세 조회", description = "특정 분류 수정 요청의 상세 내역을 조회합니다.")
    @GetMapping("/{transactionCategoryCorrectionId}")
    public BaseResponse<TransactionCategoryCorrection> getCorrectionDetail(
            @PathVariable Long transactionCategoryCorrectionId) {
        return BaseResponse.ok(correctionRepository.findById(transactionCategoryCorrectionId)
                .orElseThrow(() -> new com.poco.core.global.exception.BaseException(com.poco.core.global.exception.ErrorCode.NOT_FOUND)));
    }
}
