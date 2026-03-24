package com.poco.invest.infrastructure.client;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.Map;

/**
 * 금융망(fin 서버) 이체 API 클라이언트.
 * ETF 매수/매도 시 미래에셋 계좌 ↔ 한국예탁결제원 계좌 간 이체를 기록한다.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class FinTransferClient {

    private final RestTemplate restTemplate;

    @Value("${fin.api.url}")
    private String finBaseUrl;

    /** 한국예탁결제원 결제 계좌번호 (fin DB에 사전 INSERT 필요) */
    private static final String KSD_ACCOUNT_NO = "55000000001";

    /**
     * ETF 매수: 사용자 미래에셋 계좌 → 한국예탁결제원 (출금)
     * ETF 매도: 한국예탁결제원 → 사용자 미래에셋 계좌 (입금)
     *
     * @param finAccountNo 사용자 미래에셋 금융망 계좌번호
     * @param orderSide    "BUY" or "SELL"
     * @param amount       거래 금액
     * @param ticker       ETF 티커 (KODEX200 등)
     * @param quantity     수량
     */
    public void recordEtfTransaction(String finAccountNo, String orderSide,
                                     BigDecimal amount, String ticker, int quantity) {
        if (finAccountNo == null || finAccountNo.isBlank()) {
            log.warn("finAccountNo is null — skipping fin transfer recording");
            return;
        }

        try {
            String memo = ticker + " ETF " + (orderSide.equals("BUY") ? "매수" : "매도")
                    + " " + quantity + "주";

            String fromAccountNo = orderSide.equals("BUY") ? finAccountNo : KSD_ACCOUNT_NO;
            String toAccountNo   = orderSide.equals("BUY") ? KSD_ACCOUNT_NO : finAccountNo;

            Map<String, Object> body = Map.of(
                    "fromAccountNo", fromAccountNo,
                    "toAccountNo",   toAccountNo,
                    "amount",        amount,
                    "memo",          memo
            );

            restTemplate.postForObject(finBaseUrl + "/api/v1/transfers", body, Void.class);
            log.info("Recorded ETF {} in fin server: {} {} KRW ({})", orderSide, amount, ticker, finAccountNo);

        } catch (Exception e) {
            // 금융망 기록 실패는 주문 자체를 롤백하지 않음 (non-critical side effect)
            log.error("Failed to record ETF transaction in fin server: {}", e.getMessage(), e);
        }
    }
}
