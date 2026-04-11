package com.poco.fin.global.util;

import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

/**
 * 거래 고유번호 채번
 * - 계좌 거래: ATX-YYYYMMDD-NNNNNN
 * - 카드 거래: CTX-YYYYMMDD-NNNNNN
 */
@Component
public class TxUniqueNoGenerator {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd");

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
        return UUID.randomUUID().toString().replaceAll("-", "").substring(0, 10).toUpperCase();
    }
}
