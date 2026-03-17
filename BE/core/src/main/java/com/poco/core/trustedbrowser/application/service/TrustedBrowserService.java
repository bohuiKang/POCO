package com.poco.core.trustedbrowser.application.service;

import com.poco.core.trustedbrowser.domain.model.TrustedBrowser;
import com.poco.core.trustedbrowser.domain.repository.TrustedBrowserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TrustedBrowserService {

    private final TrustedBrowserRepository trustedBrowserRepository;

    @Transactional
    public String registerTrustedBrowser(Long userId, String browserName) {
        String token = UUID.randomUUID().toString();
        TrustedBrowser browser = TrustedBrowser.builder()
                .userId(userId)
                .browserToken(token)
                .browserName(browserName)
                .lastUsedAt(LocalDateTime.now())
                .build();
        
        trustedBrowserRepository.save(browser);
        return token;
    }

    @Transactional(readOnly = true)
    public boolean isTrustedBrowser(Long userId, String browserToken) {
        if (browserToken == null || browserToken.isBlank()) {
            return false;
        }
        return trustedBrowserRepository.findByUserIdAndBrowserToken(userId, browserToken)
                .map(browser -> {
                    // 실제 구현 시에는 기간 만료 체크 등을 추가할 수 있음
                    return true;
                }).orElse(false);
    }

    @Transactional
    public void updateLastUsed(Long userId, String browserToken) {
        trustedBrowserRepository.findByUserIdAndBrowserToken(userId, browserToken)
                .ifPresent(TrustedBrowser::updateLastUsedAt);
    }
}
