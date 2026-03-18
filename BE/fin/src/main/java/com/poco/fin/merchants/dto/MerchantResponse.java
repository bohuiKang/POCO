package com.poco.fin.merchants.dto;

import com.poco.fin.merchants.domain.Merchant;

import java.time.OffsetDateTime;

public record MerchantResponse(
        Long merchantId,
        Long categoryId,
        String merchantName,
        String status,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public static MerchantResponse from(Merchant merchant) {
        return new MerchantResponse(
                merchant.getMerchantId(),
                merchant.getCategoryId(),
                merchant.getMerchantName(),
                merchant.getStatus(),
                merchant.getCreatedAt(),
                merchant.getUpdatedAt()
        );
    }
}
