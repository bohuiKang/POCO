package com.poco.fin.cardproducts.dto;

import java.math.BigDecimal;

public record UpdateCardProductRequest(
        String cardName,
        BigDecimal baselinePerformance,
        BigDecimal maxBenefitLimit,
        String cardDescription,
        String status
) {}
