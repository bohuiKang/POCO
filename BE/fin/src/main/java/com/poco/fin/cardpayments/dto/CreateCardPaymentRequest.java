package com.poco.fin.cardpayments.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record CreateCardPaymentRequest(
        @NotNull Long cardId,
        @NotNull Long merchantId,
        @DecimalMin(value = "0.01", message = "결제 금액은 0보다 커야 합니다.")
        BigDecimal amount,
        java.time.LocalDate transactionDate,
        java.time.LocalTime transactionTime
) {}
