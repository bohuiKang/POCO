package com.poco.core.transfer.application.service;

import com.poco.core.certificate.api.facade.CertificateQueryFacade;
import com.poco.core.distribution.infrastructure.client.FinTransferClient;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.transfer.api.request.TransferRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransferService {

    private final CertificateQueryFacade certificateQueryFacade;
    private final FinTransferClient finTransferClient;

    public void transfer(Long userId, TransferRequest request) {
        // 1. PIN 인증 검증
        boolean isPinValid = certificateQueryFacade.verifyPin(userId, request.pin());
        if (!isPinValid) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증서 PIN이 올바르지 않습니다.");
        }

        // 2. 외부 송금(fin) 릴레이
        try {
            finTransferClient.transfer(
                request.fromAccountNo(),
                request.toAccountNo(),
                request.amount(),
                request.memo()
            );
            log.info("[TransferService] 이체 완료 - userId: {}, from: {}, to: {}, amount: {}", userId, request.fromAccountNo(), request.toAccountNo(), request.amount());
        } catch (Exception e) {
            log.error("[TransferService] 이체 실패 - userId: {}, error: {}", userId, e.getMessage());
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "이체 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
        }
    }
}
