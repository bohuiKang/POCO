package com.poco.core.transaction.api.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class TransactionResponse {
    private Long transactionId;
    private LocalDateTime transactionAt;
    private BigDecimal transactionAmount;
    private String transactionKind;
    private String merchantName;
    private String transactionSummary;
    private Long mainCategoryId;
    private String mainCategoryName;
    private Long subCategoryId;
    private String subCategoryName;
    private boolean isReflectedInSpending;

    public TransactionResponse() {}

    public TransactionResponse(Long transactionId, LocalDateTime transactionAt, BigDecimal transactionAmount, 
                               String transactionKind, String merchantName, String transactionSummary, 
                               Long mainCategoryId, String mainCategoryName, Long subCategoryId, String subCategoryName,
                               boolean isReflectedInSpending) {
        this.transactionId = transactionId;
        this.transactionAt = transactionAt;
        this.transactionAmount = transactionAmount;
        this.transactionKind = transactionKind;
        this.merchantName = merchantName;
        this.transactionSummary = transactionSummary;
        this.mainCategoryId = mainCategoryId;
        this.mainCategoryName = mainCategoryName;
        this.subCategoryId = subCategoryId;
        this.subCategoryName = subCategoryName;
        this.isReflectedInSpending = isReflectedInSpending;
    }

    // Manual Getters
    public Long getTransactionId() { return transactionId; }
    public LocalDateTime getTransactionAt() { return transactionAt; }
    public BigDecimal getTransactionAmount() { return transactionAmount; }
    public String getTransactionKind() { return transactionKind; }
    public String getMerchantName() { return merchantName; }
    public String getTransactionSummary() { return transactionSummary; }
    public Long getMainCategoryId() { return mainCategoryId; }
    public String getMainCategoryName() { return mainCategoryName; }
    public Long getSubCategoryId() { return subCategoryId; }
    public String getSubCategoryName() { return subCategoryName; }
    public boolean isReflectedInSpending() { return isReflectedInSpending; }

    public static TransactionResponseBuilder builder() {
        return new TransactionResponseBuilder();
    }

    public static class TransactionResponseBuilder {
        private Long transactionId;
        private LocalDateTime transactionAt;
        private BigDecimal transactionAmount;
        private String transactionKind;
        private String merchantName;
        private String transactionSummary;
        private Long mainCategoryId;
        private String mainCategoryName;
        private Long subCategoryId;
        private String subCategoryName;
        private boolean isReflectedInSpending;

        public TransactionResponseBuilder transactionId(Long transactionId) { this.transactionId = transactionId; return this; }
        public TransactionResponseBuilder transactionAt(LocalDateTime transactionAt) { this.transactionAt = transactionAt; return this; }
        public TransactionResponseBuilder transactionAmount(BigDecimal transactionAmount) { this.transactionAmount = transactionAmount; return this; }
        public TransactionResponseBuilder transactionKind(String transactionKind) { this.transactionKind = transactionKind; return this; }
        public TransactionResponseBuilder merchantName(String merchantName) { this.merchantName = merchantName; return this; }
        public TransactionResponseBuilder transactionSummary(String transactionSummary) { this.transactionSummary = transactionSummary; return this; }
        public TransactionResponseBuilder mainCategoryId(Long mainCategoryId) { this.mainCategoryId = mainCategoryId; return this; }
        public TransactionResponseBuilder mainCategoryName(String mainCategoryName) { this.mainCategoryName = mainCategoryName; return this; }
        public TransactionResponseBuilder subCategoryId(Long subCategoryId) { this.subCategoryId = subCategoryId; return this; }
        public TransactionResponseBuilder subCategoryName(String subCategoryName) { this.subCategoryName = subCategoryName; return this; }
        public TransactionResponseBuilder isReflectedInSpending(boolean isReflectedInSpending) { this.isReflectedInSpending = isReflectedInSpending; return this; }

        public TransactionResponse build() {
            return new TransactionResponse(transactionId, transactionAt, transactionAmount, transactionKind, 
                                           merchantName, transactionSummary, mainCategoryId, mainCategoryName, 
                                           subCategoryId, subCategoryName, isReflectedInSpending);
        }
    }
}
