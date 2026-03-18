package com.poco.core.transaction.api.facade;

import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.transaction.domain.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class TransactionCommandFacadeImpl implements TransactionCommandFacade {

    private final TransactionRepository transactionRepository;

    @Override
    @Transactional
    public void saveTransaction(TransactionSyncDto dto) {
        Transaction tx = Transaction.builder()
                .accountId(dto.getAccountId())
                .finTransactionId(dto.getFinTransactionId())
                .transactionUniqueNo(dto.getTransactionUniqueNo())
                .transactionDate(dto.getTransactionDate())
                .transactionTime(dto.getTransactionTime())
                .transactionType(dto.getTransactionType())
                .transactionTypeName(dto.getTransactionTypeName())
                .transactionAccountNo(dto.getTransactionAccountNo())
                .transactionBalance(dto.getTransactionBalance())
                .transactionAfterBalance(dto.getTransactionAfterBalance())
                .transactionSummary(dto.getTransactionSummary())
                .transactionMemo(dto.getTransactionMemo())
                .build();
        transactionRepository.save(tx);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsByFinTransactionId(Long finTransactionId) {
        return transactionRepository.existsByFinTransactionId(finTransactionId);
    }
}
