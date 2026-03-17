package com.poco.core.trustedbrowser.infrastructure.facade;

import com.poco.core.trustedbrowser.api.facade.TrustedBrowserQueryFacade;
import com.poco.core.trustedbrowser.application.service.TrustedBrowserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class InternalTrustedBrowserQueryFacade implements TrustedBrowserQueryFacade {

    private final TrustedBrowserService trustedBrowserService;

    @Override
    public boolean isTrustedBrowser(Long userId, String browserToken) {
        return trustedBrowserService.isTrustedBrowser(userId, browserToken);
    }
}
