package com.poco.core.certificate.application.service;

import com.poco.core.certificate.api.request.IssueCertificateRequest;
import com.poco.core.certificate.api.response.CertificateResponse;
import com.poco.core.certificate.domain.model.Certificate;
import com.poco.core.certificate.domain.repository.CertificateRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CertificateService {

    private final CertificateRepository certificateRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public CertificateResponse issueCertificate(Long userId, IssueCertificateRequest request) {
        // 1. PIN 확인 값 일치 여부 체크
        if (!request.getCertificatePin().equals(request.getCertificatePinConfirmation())) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "PIN과 PIN 재확인 값이 일치하지 않습니다.");
        }

        // 2. 기존 인증서 존재 여부 체크
        if (certificateRepository.existsByUserIdAndCertificateStatus(userId, Certificate.CertificateStatus.ISSUED)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "해당 사용자에 대해 유효한 인증서가 이미 존재합니다.");
        }

        // 3. PIN 해싱 (BCrypt 활용)
        String pinHash = hashPin(request.getCertificatePin());

        Certificate certificate = Certificate.builder()
                .userId(userId)
                .pinHash(pinHash)
                .certificateStatus(Certificate.CertificateStatus.ISSUED)
                .build();

        Certificate saved = certificateRepository.save(certificate);

        return CertificateResponse.builder()
                .certificateId(saved.getId())
                .certificateStatus(saved.getCertificateStatus().name())
                .issuedAt(saved.getIssuedAt())
                .lastAuthenticatedAt(saved.getLastAuthenticatedAt())
                .build();
    }

    @Transactional(readOnly = true)
    public List<CertificateResponse> getCertificates(Long userId) {
        return certificateRepository.findAllByUserId(userId).stream()
                .map(c -> CertificateResponse.builder()
                        .certificateId(c.getId())
                        .certificateStatus(c.getCertificateStatus().name())
                        .issuedAt(c.getIssuedAt())
                        .lastAuthenticatedAt(c.getLastAuthenticatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    private String hashPin(String pin) {
        return passwordEncoder.encode(pin);
    }
}
