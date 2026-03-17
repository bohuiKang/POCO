package com.poco.core.trustedbrowser.api.facade;

public interface TrustedBrowserQueryFacade {
    boolean isTrustedBrowser(Long userId, String browserToken);
}
