package com.poco.fin.global.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicLong;

/**
 * 거래 고유번호 채번
 * - 계좌 거래: ATX-YYYYMMDD-NNNNNN
 * - 카드 거래: CTX-YYYYMMDD-NNNNNN
 */
@Component
public class TxUniqueNoGenerator {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final AtomicLong sequence = new AtomicLong(0);

    public String generateAccountTx() {
        return "ATX-" + today() + "-" + nextSeq();
    }

    public String generateCardTx() {
        return "CTX-" + today() + "-" + nextSeq();
    }

    private String today() {
        return LocalDate.now().format(DATE_FORMAT);
    }

    private String nextSeq() {
        return String.format("%06d", sequence.incrementAndGet() % 1_000_000);
    }
}
