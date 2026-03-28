package com.poco.core.transaction.application.service;

import com.poco.core.category.domain.model.MainCategory;
import com.poco.core.category.domain.model.SubCategory;
import com.poco.core.category.domain.repository.MainCategoryRepository;
import com.poco.core.category.domain.repository.SubCategoryRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.transaction.api.request.TransactionCategoryCorrectionRequest;
import com.poco.core.transaction.api.response.TransactionDetailResponse;
import com.poco.core.transaction.api.response.TransactionResponse;
import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.transaction.domain.model.TransactionCategoryCorrection;
import com.poco.core.transaction.domain.repository.TransactionCategoryCorrectionRepository;
import com.poco.core.transaction.domain.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final TransactionCategoryCorrectionRepository correctionRepository;
    private final MainCategoryRepository mainCategoryRepository;
    private final SubCategoryRepository subCategoryRepository;

    public List<TransactionResponse> getTransactions(Long userId) {
        return transactionRepository.findAllByUserId(userId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<TransactionResponse> getTransactionsByAccount(Long accountId) {
        return transactionRepository.findAllByAccountId(accountId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public TransactionDetailResponse getTransactionDetail(Long transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND)); // TODO: 구체적인 에러 코드 정의 필요
        return convertToDetailResponse(transaction);
    }

    public List<TransactionResponse> getRecentTransactions(Long userId, int limit) {
        return transactionRepository.findAllByUserId(userId).stream()
                .sorted(Comparator.comparing(Transaction::getTransactionAt).reversed())
                .limit(limit)
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public TransactionCategoryCorrection correctTransactionCategory(Long userId, TransactionCategoryCorrectionRequest request) {
        Transaction transaction = transactionRepository.findById(request.getTransactionId())
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));

        if (!transaction.getUserId().equals(userId)) {
            throw new CustomException(ErrorCode.DATA_NOT_FOUND); // Or FORBIDDEN if available
        }

        // 1. 수정 이력 생성
        TransactionCategoryCorrection correction = TransactionCategoryCorrection.builder()
                .transactionId(transaction.getTransactionId())
                .previousMainCategoryId(transaction.getMainCategoryId())
                .previousSubCategoryId(transaction.getSubCategoryId())
                .correctedMainCategoryId(request.getCorrectedMainCategoryId())
                .correctedSubCategoryId(request.getCorrectedSubCategoryId())
                .correctedByUserId(userId)
                .correctionReason(request.getCorrectionReason())
                .build();
        correctionRepository.save(correction);

        // 2. 거래 정보 업데이트
        transaction.updateCategory(request.getCorrectedMainCategoryId(), request.getCorrectedSubCategoryId());
        transactionRepository.save(transaction);
        
        return correction;
    }

    private TransactionResponse convertToResponse(Transaction tx) {
        String mainName = tx.getMainCategoryId() != null ? 
                mainCategoryRepository.findById(tx.getMainCategoryId()).map(MainCategory::getCategoryName).orElse("-") : "-";
        String subName = tx.getSubCategoryId() != null ? 
                subCategoryRepository.findById(tx.getSubCategoryId()).map(SubCategory::getCategoryName).orElse("-") : "-";

        return TransactionResponse.builder()
                .transactionId(tx.getTransactionId())
                .transactionAt(tx.getTransactionAt())
                .transactionAmount(tx.getTransactionAmount())
                .transactionKind(tx.getTransactionKind())
                .merchantName(tx.getMerchantName())
                .transactionSummary(tx.getTransactionSummary())
                .mainCategoryId(tx.getMainCategoryId())
                .mainCategoryName(mainName)
                .subCategoryId(tx.getSubCategoryId())
                .subCategoryName(subName)
                .isReflectedInSpending(tx.isReflectedInSpending())
                .build();
    }

    private TransactionDetailResponse convertToDetailResponse(Transaction tx) {
        String mainName = tx.getMainCategoryId() != null ? 
                mainCategoryRepository.findById(tx.getMainCategoryId()).map(MainCategory::getCategoryName).orElse("-") : "-";
        String subName = tx.getSubCategoryId() != null ? 
                subCategoryRepository.findById(tx.getSubCategoryId()).map(SubCategory::getCategoryName).orElse("-") : "-";

        return TransactionDetailResponse.builder()
                .transactionId(tx.getTransactionId())
                .transactionAt(tx.getTransactionAt())
                .transactionAmount(tx.getTransactionAmount())
                .transactionKind(tx.getTransactionKind())
                .merchantName(tx.getMerchantName())
                .transactionSummary(tx.getTransactionSummary())
                .transactionMemo(tx.getTransactionMemo())
                .transactionAfterBalance(tx.getTransactionAfterBalance())
                .mainCategoryId(tx.getMainCategoryId())
                .mainCategoryName(mainName)
                .subCategoryId(tx.getSubCategoryId())
                .subCategoryName(subName)
                .isReflectedInSpending(tx.isReflectedInSpending())
                .build();
    }
}
