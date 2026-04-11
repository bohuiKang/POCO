package com.poco.core.certificate.domain.repository;

import com.poco.core.certificate.domain.model.Certificate;

import java.util.List;
import java.util.Optional;

public interface CertificateRepository {
    Certificate save(Certificate certificate);
    Optional<Certificate> findById(Long id);
    List<Certificate> findAllByUserId(Long userId);
    boolean existsByUserIdAndCertificateStatus(Long userId, Certificate.CertificateStatus status);
    Optional<Certificate> findByUserIdAndCertificateStatus(Long userId, Certificate.CertificateStatus status);
}
