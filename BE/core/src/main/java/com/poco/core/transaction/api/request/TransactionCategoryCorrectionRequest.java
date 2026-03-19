package com.poco.core.transaction.api.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class TransactionCategoryCorrectionRequest {
    @NotNull
    private Long transactionId;
    @NotNull
    private Long correctedMainCategoryId;
    private Long correctedSubCategoryId;
    private String correctionReason;
}
