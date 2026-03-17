package com.poco.core.trustedbrowser.api.facade;

import com.poco.core.trustedbrowser.application.service.TrustedBrowserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@Transactional
public class TrustedBrowserCommandFacade {

    private final TrustedBrowserService trustedBrowserService;

    public String registerTrustedBrowser(Long userId, String browserName) {
        return trustedBrowserService.registerTrustedBrowser(userId, browserName);
    }

    public void updateLastUsed(Long userId, String browserToken) {
        trustedBrowserService.updateLastUsed(userId, browserToken);
    }
}
