package com.poco.fin.merchants.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateMerchantRequest(
        @NotNull(message = "카테고리 식별자는 필수입니다.")
        Long categoryId,

        @NotBlank(message = "가맹점명은 필수입니다.")
        @Size(max = 150, message = "가맹점명은 150자 이하여야 합니다.")
        String merchantName
) {}
