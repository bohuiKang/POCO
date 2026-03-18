package com.poco.fin.global.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

/**
 * 카드번호 채번: 16자리 숫자 (앞 6자리는 BIN 고정: 512345)
 */
@Component
public class CardNoGenerator {

    private static final SecureRandom random = new SecureRandom();
    private static final String BIN = "512345"; // 샌드박스 고정 BIN

    public String generate() {
        long suffix = (long) (random.nextDouble() * 10_000_000_000L);
        return BIN + String.format("%010d", suffix);
    }
}
