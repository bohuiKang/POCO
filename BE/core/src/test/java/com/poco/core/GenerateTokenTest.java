package com.poco.core;

import com.poco.core.global.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;

public class GenerateTokenTest {
    @Test
    public void generateToken() {
        JwtTokenProvider provider = new JwtTokenProvider("very-secret-key-that-should-be-at-least-thirty-two-characters-long", 360000000, 86400000);
        String token = provider.createLevel2AccessToken(9999L);
        System.out.println("TEST_TOKEN_START_" + token + "_TEST_TOKEN_END");
    }
}
