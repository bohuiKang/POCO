package com.poco.fin.cardpayments.controller;

import com.poco.fin.cardpayments.dto.CardPaymentResponse;
import com.poco.fin.cardpayments.dto.CreateCardPaymentRequest;
import com.poco.fin.cardpayments.service.CardPaymentService;
import com.poco.fin.global.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "CardPayment", description = "카드 결제 승인 및 취소 API")
@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/card-payments")
public class CardPaymentController {

    private final CardPaymentService cardPaymentService;

    @Operation(summary = "카드 결제 승인", description = "카드 번호와 가맹점 정보를 통해 결제를 승인하고 거래내역을 생성합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<CardPaymentResponse>> pay(
            @Valid @RequestBody CreateCardPaymentRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created(cardPaymentService.pay(request)));
    }

    @Operation(summary = "카드 결제 취소", description = "결제 건에 대해 취소를 진행하며, 기존 승인 내역의 상태를 변경합니다.")
    @PostMapping("/{cardPaymentId}/cancellations")
    public ResponseEntity<ApiResponse<CardPaymentResponse>> cancel(@PathVariable Long cardPaymentId) {
        return ResponseEntity.ok(ApiResponse.ok(cardPaymentService.cancel(cardPaymentId)));
    }
}
