package com.poco.invest.application.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class PriceCacheService {

    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private static final String PRICE_KEY_PREFIX = "price:ticker:";

    public void cachePrice(String ticker, String stockName, BigDecimal price) {
        try {
            String key = PRICE_KEY_PREFIX + ticker;
            long now = Instant.now().getEpochSecond();
            
            Map<String, Object> priceData = new HashMap<>();
            priceData.put("stockCode", ticker);
            priceData.put("stockName", stockName);
            priceData.put("currentPrice", price);
            priceData.put("timestamp", LocalDateTime.now().toString());

            String jsonValue = objectMapper.writeValueAsString(priceData);

            // Add to Sorted Set with current timestamp as score
            redisTemplate.opsForZSet().add(key, jsonValue, now);
            
            // Cleanup: Remove prices older than 24 hours
            long twentyFourHoursAgo = now - (24 * 60 * 60);
            redisTemplate.opsForZSet().removeRangeByScore(key, 0, twentyFourHoursAgo);
            
            log.debug("Accumulated price for {} ({}): {}", ticker, stockName, price);
        } catch (Exception e) {
            log.error("Failed to cache price for {} ({})", ticker, stockName, e);
        }
    }

    public BigDecimal getCachedPrice(String ticker) {
        String key = PRICE_KEY_PREFIX + ticker;
        // Get the latest member (highest score)
        Set<String> latest = redisTemplate.opsForZSet().reverseRange(key, 0, 0);
        if (latest != null && !latest.isEmpty()) {
            try {
                String json = latest.iterator().next();
                Map<?, ?> data = objectMapper.readValue(json, Map.class);
                return new BigDecimal(data.get("currentPrice").toString());
            } catch (Exception e) {
                log.error("Failed to parse cached price for {}", ticker, e);
            }
        }
        return null;
    }
}
