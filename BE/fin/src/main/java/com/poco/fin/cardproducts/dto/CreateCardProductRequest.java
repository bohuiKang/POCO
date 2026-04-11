package com.poco.fin.cardproducts.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record CreateCardProductRequest(
        @NotBlank String cardIssuerCode,
        @NotBlank @Size(max = 100) String cardIssuerName,
        @NotBlank @Size(max = 150) String cardName,
        @NotBlank String cardTypeCode,
        @NotBlank @Size(max = 100) String cardTypeName,
        BigDecimal baselinePerformance,
        BigDecimal maxBenefitLimit,
        String cardDescription,
        List<BenefitRequest> benefits
) {}
