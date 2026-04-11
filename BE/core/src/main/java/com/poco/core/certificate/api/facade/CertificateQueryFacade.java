package com.poco.core.certificate.api.facade;

public interface CertificateQueryFacade {
    boolean verifyPin(Long userId, String pin);
}
