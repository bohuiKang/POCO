package com.poco.fin.global.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

/**
 * CVC 생성: 3자리 숫자 난수
 */
@Component
public class CvcGenerator {

    private static final SecureRandom random = new SecureRandom();

    public String generate() {
        return String.format("%03d", random.nextInt(1000));
    }
}
