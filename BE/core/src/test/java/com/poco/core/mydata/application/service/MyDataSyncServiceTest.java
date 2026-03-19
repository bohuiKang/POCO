package com.poco.core.mydata.application.service;

import com.poco.core.account.api.facade.AccountCommandFacade;
import com.poco.core.account.api.facade.AccountSyncDto;
import com.poco.core.mydata.infrastructure.client.FinAccountClient;
import com.poco.core.card.api.facade.CardCommandFacade;
import com.poco.core.card.api.facade.CardSyncDto;
import com.poco.core.card.api.facade.CardTransactionSyncDto;
import com.poco.core.mydata.infrastructure.client.FinCardClient;
import com.poco.core.transaction.api.facade.TransactionCommandFacade;
import com.poco.core.transaction.api.facade.TransactionSyncDto;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MyDataSyncServiceTest {

    @InjectMocks
    private MyDataSyncService myDataSyncService;

    @Mock
    private FinAccountClient finAccountClient;
    @Mock
    private FinCardClient finCardClient;
    @Mock
    private AccountCommandFacade accountCommandFacade;
    @Mock
    private TransactionCommandFacade transactionCommandFacade;
    @Mock
    private CardCommandFacade cardCommandFacade;

    @Test
    @DisplayName("계좌 동기화 성공 테스트 - 신규 거래 포함")
    void syncAccounts_success() {
        // given
        Long bankUserId = 100L;
        Long finAccountId = 501L;
        Long internalAccountId = 1L;

        Map<String, Object> finAccount = new HashMap<>();
        finAccount.put("accountId", finAccountId);
        finAccount.put("bankCode", "088");
        finAccount.put("bankName", "신한은행");
        finAccount.put("accountNo", "110123456789");
        finAccount.put("accountName", "주거래계좌");
        finAccount.put("accountTypeCode", "1");
        finAccount.put("accountTypeName", "입출금");
        finAccount.put("currency", "KRW");
        finAccount.put("accountBalance", 1000000);

        given(finAccountClient.getAccountsByUserId(bankUserId)).willReturn(List.of(finAccount));
        given(accountCommandFacade.upsertAccount(any(AccountSyncDto.class))).willReturn(internalAccountId);

        Map<String, Object> finTx = new HashMap<>();
        finTx.put("accountTransactionId", 901L);
        finTx.put("transactionUniqueNo", "TX123");
        finTx.put("transactionDate", "2026-03-17");
        finTx.put("transactionTime", "12:00:00");
        finTx.put("transactionType", "1");
        finTx.put("transactionTypeName", "출금");
        finTx.put("transactionAccountNo", "9876543210");
        finTx.put("transactionBalance", 10000);
        finTx.put("transactionAfterBalance", 990000);
        finTx.put("transactionSummary", "편의점");
        finTx.put("transactionMemo", "");

        given(finAccountClient.getTransactions(finAccountId, null, null)).willReturn(List.of(finTx));
        given(transactionCommandFacade.existsByFinTransactionId(901L)).willReturn(false);

        // when
        myDataSyncService.syncAccounts(bankUserId);

        // then
        verify(accountCommandFacade).upsertAccount(any(AccountSyncDto.class));
        verify(transactionCommandFacade).saveTransaction(any(TransactionSyncDto.class));
    }

    @Test
    @DisplayName("카드 동기화 성공 테스트 - 중복 거래 제외")
    void syncCards_success_skipDuplicate() {
        // given
        Long bankUserId = 100L;
        Long finCardId = 701L;
        Long internalCardId = 2L;

        Map<String, Object> finCard = new HashMap<>();
        finCard.put("cardId", finCardId);
        finCard.put("linkedAccountId", 501L);
        finCard.put("cardNo", "1234-5678-9012-3456");
        finCard.put("cardExpiryDate", "2030-12-31");
        finCard.put("status", "NORMAL");

        given(finCardClient.getCardsByUserId(bankUserId)).willReturn(List.of(finCard));
        given(cardCommandFacade.upsertCard(any(CardSyncDto.class))).willReturn(internalCardId);

        Map<String, Object> finTx = new HashMap<>();
        finTx.put("cardTransactionId", 801L);
        finTx.put("transactionUniqueNo", "CTX123");
        finTx.put("transactionDate", "2026-03-17");
        finTx.put("transactionTime", "13:00:00");
        finTx.put("transactionBalance", 5000);
        finTx.put("cardStatus", "1");

        given(finCardClient.getTransactions(finCardId, null, null)).willReturn(List.of(finTx));
        given(cardCommandFacade.existsByFinCardTransactionId(801L)).willReturn(true); // 중복 발생 가정

        // when
        myDataSyncService.syncCards(bankUserId);

        // then
        verify(cardCommandFacade).upsertCard(any(CardSyncDto.class));
        verify(cardCommandFacade, never()).saveCardTransaction(any(CardTransactionSyncDto.class));
    }
}
