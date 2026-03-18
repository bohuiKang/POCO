package com.poco.fin.global.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

/**
 * 계좌번호 채번: bankCode(3자리) + 난수(9자리) = 총 12자리
 */
@Component
public class AccountNoGenerator {

    private static final SecureRandom random = new SecureRandom();

    public String generate(String bankCode) {
        String code = bankCode.length() >= 3 ? bankCode.substring(0, 3) : String.format("%3s", bankCode).replace(' ', '0');
        long suffix = (long) (random.nextDouble() * 1_000_000_000L);
        return code + String.format("%09d", suffix);
    }
}
