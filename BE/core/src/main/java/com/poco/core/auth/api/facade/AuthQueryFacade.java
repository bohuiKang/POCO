package com.poco.core.auth.api.facade;
 
import com.poco.core.auth.api.response.UserSummaryResponse;
import com.poco.core.auth.domain.model.BankAccountVerification;
import com.poco.core.auth.domain.model.IdentityVerification;
import com.poco.core.auth.domain.repository.BankAccountVerificationRepository;
import com.poco.core.auth.domain.repository.IdentityVerificationRepository;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
 
@Component
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuthQueryFacade {
 
    private final IdentityVerificationRepository identityVerificationRepository;
    private final BankAccountVerificationRepository bankAccountVerificationRepository;
    private final UserRepository userRepository;

    public UserSummaryResponse getUserById(Long userId) {
        return userRepository.findById(userId)
                .map(UserSummaryResponse::fromEntity)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
    }

    public Optional<String> getUserOnboardingStatus(Long userId) {
        return userRepository.findById(userId)
                .map(u -> u.getOnboardingStatus().name());
    }
 
    public boolean isIdentityVerified(Long identityVerificationId) {
        if (identityVerificationId == null) return false;
        return identityVerificationRepository.findById(identityVerificationId)
                .map(v -> v.getVerificationStatus() == IdentityVerification.VerificationStatus.VERIFIED)
                .orElse(false);
    }
 
    public boolean isBankAccountVerified(Long bankAccountVerificationId) {
        if (bankAccountVerificationId == null) return false;
        return bankAccountVerificationRepository.findById(bankAccountVerificationId)
                .map(v -> v.getVerificationStatus() == BankAccountVerification.VerificationStatus.COMPLETED)
                .orElse(false);
    }
}
