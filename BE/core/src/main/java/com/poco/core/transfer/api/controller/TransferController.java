package com.poco.core.transfer.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.transfer.api.request.TransferRequest;
import com.poco.core.transfer.application.service.TransferService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Transfer", description = "자유 송금(이체) API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class TransferController {

    private final TransferService transferService;

    @Operation(summary = "일반 계좌 송금", description = "출금계좌, 입금계좌번호, 금액 및 비밀번호(PIN)를 입력받아 송금을 처리합니다.")
    @PostMapping("/users/{userId}/transfers")
    public ResponseEntity<BaseResponse<String>> createTransfer(
            @PathVariable Long userId,
            @Valid @RequestBody TransferRequest request) {
        
        transferService.transfer(userId, request);
        return ResponseEntity.ok(BaseResponse.ok("송금이 성공적으로 완료되었습니다."));
    }
}
