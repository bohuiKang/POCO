package com.poco.core.transaction.api.response;

import com.poco.core.transaction.domain.model.TransactionCategoryCorrection;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class TransactionCategoryCorrectionResponse {
    private Long transactionCategoryCorrectionId;
    private Long transactionId;
    private Long previousMainCategoryId;
    private Long correctedMainCategoryId;
    private Long correctedSubCategoryId;
    private String correctionReason;
    private LocalDateTime createdAt;

    public static TransactionCategoryCorrectionResponse from(TransactionCategoryCorrection correction) {
        return TransactionCategoryCorrectionResponse.builder()
                .transactionCategoryCorrectionId(correction.getTransactionCategoryCorrectionId())
                .transactionId(correction.getTransactionId())
                .previousMainCategoryId(correction.getPreviousMainCategoryId())
                .correctedMainCategoryId(correction.getCorrectedMainCategoryId())
                .correctedSubCategoryId(correction.getCorrectedSubCategoryId())
                .correctionReason(correction.getCorrectionReason())
                .createdAt(correction.getCreatedAt())
                .build();
    }
}
