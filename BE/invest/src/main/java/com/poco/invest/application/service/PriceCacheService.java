package com.poco.invest.application.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class PriceCacheService {

    private final RedisTemplate<String, String> redisTemplate;
    private static final String PRICE_KEY_PREFIX = "price:";

    public void cachePrice(String ticker, BigDecimal price) {
        String key = PRICE_KEY_PREFIX + ticker;
        redisTemplate.opsForValue().set(key, price.toString(), 24, TimeUnit.HOURS);
        log.debug("Cached price for {}: {}", ticker, price);
    }

    public BigDecimal getCachedPrice(String ticker) {
        String key = PRICE_KEY_PREFIX + ticker;
        String price = redisTemplate.opsForValue().get(key);
        return price != null ? new BigDecimal(price) : null;
    }
}
