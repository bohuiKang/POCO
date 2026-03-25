package com.poco.fin.accounts.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateAccountRequest(
        @NotNull Long userId,
        @NotBlank String bankCode,
        @NotBlank String bankName,
        @NotBlank String accountName,
        @NotBlank String accountTypeCode,
        @NotBlank String accountTypeName,
        @NotNull LocalDate accountCreatedDate,
        LocalDate accountExpiryDate,
        BigDecimal dailyTransferLimit,
        BigDecimal oneTimeTransferLimit,
        @PositiveOrZero BigDecimal initialBalance,
        String currency
) {}
