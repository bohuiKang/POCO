package com.poco.fin.transfers.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

@Schema(description = "계좌 이체 요청 데이터")
public record CreateTransferRequest(
        @Schema(description = "출금 계좌 번호", example = "001123456789")
        @NotBlank String fromAccountNo,

        @Schema(description = "입금 계좌 번호", example = "002987654321")
        @NotBlank String toAccountNo,

        @Schema(description = "이체 금액", example = "10000.00")
        @NotNull @Positive BigDecimal amount,

        @Schema(description = "이체 메모 (적요)", example = "월세 납부")
        String memo,

        @Schema(description = "(옵션) 거래 일자", example = "2024-03-01")
        java.time.LocalDate transactionDate,

        @Schema(description = "(옵션) 거래 시간", example = "15:30:00")
        java.time.LocalTime transactionTime
) {}
