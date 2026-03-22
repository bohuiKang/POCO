package com.poco.core.certificate.application.service;

import com.poco.core.certificate.api.request.IssueCertificateRequest;
import com.poco.core.certificate.api.response.CertificateResponse;
import com.poco.core.certificate.domain.model.Certificate;
import com.poco.core.certificate.domain.repository.CertificateRepository;
import com.poco.core.auth.domain.repository.BankAccountVerificationRepository;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.auth.api.common.OnboardingStatus;
import com.poco.core.auth.domain.model.BankAccountVerification;
import com.poco.core.global.security.JwtTokenProvider;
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
    private final BankAccountVerificationRepository bankAccountVerificationRepository;
    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;
    private final VerificationTokenService verificationTokenService;

    @Transactional
    public CertificateResponse issueCertificate(Long userId, IssueCertificateRequest request) {
        // 1. PIN 확인 값 일치 여부 체크
        if (!request.getPin().equals(request.getPinConfirm())) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "PIN과 PIN 재확인 값이 일치하지 않습니다.");
        }

        // 2. 1원 송금 인증 완료 여부 체크 (Phase 2 필수)
        if (request.getBankAccountVerificationId() == null) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "1원 송금 인증 ID가 누락되었습니다.");
        }
        
        boolean isBankVerified = bankAccountVerificationRepository.existsByBankAccountVerificationIdAndVerificationStatus(
                request.getBankAccountVerificationId(), BankAccountVerification.VerificationStatus.COMPLETED);
        
        if (!isBankVerified) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "1원 송금 인증이 완료되지 않았습니다.");
        }

        // 3. 기존 인증서 존재 여부 체크 (이미 존재한다면 상태 보정 후 성공 응답)
        java.util.Optional<Certificate> existingCertificate = certificateRepository.findByUserIdAndCertificateStatus(userId, Certificate.CertificateStatus.ISSUED);
        if (existingCertificate.isPresent()) {
            Certificate certificate = existingCertificate.get();
            // 사용자 온보딩 상태 자동 보정
            userRepository.findById(userId).ifPresent(user -> {
                user.updateOnboardingStatus(OnboardingStatus.CERTIFICATE_ISSUED);
                userRepository.save(user);
            });

            String accessToken = jwtTokenProvider.createLevel2AccessToken(userId);
            String refreshToken = jwtTokenProvider.createRefreshToken(userId);

            return CertificateResponse.builder()
                    .certificateId(certificate.getCertificateId())
                    .certificateStatus(certificate.getCertificateStatus().name())
                    .issuedAt(certificate.getIssuedAt())
                    .lastAuthenticatedAt(certificate.getLastAuthenticatedAt())
                    .accessToken(accessToken)
                    .refreshToken(refreshToken)
                    .build();
        }

        // 4. PIN 해싱 (BCrypt 활용)
        String pinHash = hashPin(request.getPin());

        Certificate certificate = Certificate.builder()
                .userId(userId)
                .pinHash(pinHash)
                .certificateStatus(Certificate.CertificateStatus.ISSUED)
                .build();

        Certificate saved = certificateRepository.save(certificate);

        // 5. 사용자 온보딩 상태 업데이트
        userRepository.findById(userId).ifPresent(user -> {
            user.updateOnboardingStatus(OnboardingStatus.CERTIFICATE_ISSUED);
            userRepository.save(user); // 명시적 저장 추가
        });

        // 6. step-up 토큰 생성 (인증서 발급 직후는 PIN 인증된 상태이므로 Level 2 토큰 발급)
        String accessToken = jwtTokenProvider.createLevel2AccessToken(userId);
        String refreshToken = jwtTokenProvider.createRefreshToken(userId);

        return CertificateResponse.builder()
                .certificateId(saved.getCertificateId())
                .certificateStatus(saved.getCertificateStatus().name())
                .issuedAt(saved.getIssuedAt())
                .lastAuthenticatedAt(saved.getLastAuthenticatedAt())
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .build();
    }

    @Transactional(readOnly = true)
    public List<CertificateResponse> getCertificates(Long userId) {
        return certificateRepository.findAllByUserId(userId).stream()
                .map(c -> CertificateResponse.builder()
                        .certificateId(c.getCertificateId())
                        .certificateStatus(c.getCertificateStatus().name())
                        .issuedAt(c.getIssuedAt())
                        .lastAuthenticatedAt(c.getLastAuthenticatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CertificateResponse verifyPin(Long userId, com.poco.core.certificate.api.request.VerifyPinRequest request) {
        return verifyPinInternal(userId, request.getPin(), request.getTargetAction());
    }

    @Transactional(readOnly = true)
    public CertificateResponse verifyPin(Long userId, String pin) {
        return verifyPinInternal(userId, pin, null);
    }

    private CertificateResponse verifyPinInternal(Long userId, String pin, String targetAction) {
        Certificate certificate = certificateRepository.findByUserIdAndCertificateStatus(userId, Certificate.CertificateStatus.ISSUED)
                .orElseThrow(() -> new CustomException(ErrorCode.INVALID_INPUT_VALUE, "유효한 인증서가 존재하지 않습니다."));

        if (!passwordEncoder.matches(pin, certificate.getPinHash())) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "PIN 번호가 일치하지 않습니다.");
        }

        // PIN 인증 성공 시 step-up 토큰 생성 (Level 2)
        String accessToken = jwtTokenProvider.createLevel2AccessToken(userId);
        String refreshToken = jwtTokenProvider.createRefreshToken(userId);

        // 대상 액션이 존재할 경우 단기 검증 토큰 발급
        String verificationToken = null;
        if (targetAction != null) {
            verificationToken = verificationTokenService.issueToken(userId, targetAction);
        }

        return CertificateResponse.builder()
                .certificateId(certificate.getCertificateId())
                .certificateStatus(certificate.getCertificateStatus().name())
                .issuedAt(certificate.getIssuedAt())
                .lastAuthenticatedAt(certificate.getLastAuthenticatedAt())
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .verificationToken(verificationToken)
                .build();
    }

    private String hashPin(String pin) {
        return passwordEncoder.encode(pin);
    }
}
