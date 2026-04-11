package com.poco.fin.transfers.controller;

import com.poco.fin.global.response.ApiResponse;
import com.poco.fin.transfers.dto.CreateTransferRequest;
import com.poco.fin.transfers.dto.TransferResponse;
import com.poco.fin.transfers.service.TransferService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Transfer", description = "계좌 간 실시간 이체 API")
@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/transfers")
public class TransferController {

    private final TransferService transferService;

    @Operation(summary = "실시간 계좌 이체", description = "출금 계좌에서 입금 계좌로 금액을 이체하고 양측에 거래내역을 생성합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<TransferResponse>> transfer(
            @Valid @RequestBody CreateTransferRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created(transferService.transfer(request)));
    }
}
