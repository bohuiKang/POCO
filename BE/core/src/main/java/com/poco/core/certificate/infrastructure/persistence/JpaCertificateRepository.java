package com.poco.core.certificate.infrastructure.persistence;

import com.poco.core.certificate.domain.model.Certificate;
import com.poco.core.certificate.domain.repository.CertificateRepository;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JpaCertificateRepository extends JpaRepository<Certificate, Long>, CertificateRepository {
}
