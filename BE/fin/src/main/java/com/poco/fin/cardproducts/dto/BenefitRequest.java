package com.poco.fin.cardproducts.dto;

import java.math.BigDecimal;
import java.util.List;

public record BenefitRequest(
        String benefitName,
        String benefitCategoryName,
        BigDecimal discountRate,
        BigDecimal benefitLimitAmount,
        String conditionText,
        Integer displayOrder
) {}
