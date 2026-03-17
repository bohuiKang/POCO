package com.poco.core.certificate.infrastructure.facade;

import com.poco.core.certificate.api.facade.CertificateQueryFacade;
import com.poco.core.certificate.domain.model.Certificate;
import com.poco.core.certificate.domain.repository.CertificateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InternalCertificateQueryFacade implements CertificateQueryFacade {

    private final CertificateRepository certificateRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public boolean verifyPin(Long userId, String pin) {
        return certificateRepository.findAllByUserId(userId).stream()
                .filter(c -> c.getCertificateStatus() == Certificate.CertificateStatus.ISSUED)
                .findFirst()
                .map(c -> passwordEncoder.matches(pin, c.getPinHash()))
                .orElse(false);
    }
}
