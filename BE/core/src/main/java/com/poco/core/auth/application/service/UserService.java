package com.poco.core.auth.application.service;

import com.poco.core.auth.api.request.CreateUserRequest;
import com.poco.core.auth.api.request.UpdateUserRequest;
import com.poco.core.auth.api.facade.AuthQueryFacade;
import com.poco.core.auth.api.response.UpdateUserResponse;
import com.poco.core.auth.api.response.UserBasicInfoResponse;
import com.poco.core.auth.api.response.UserResponse;
import com.poco.core.auth.api.common.OnboardingStatus;
import com.poco.core.auth.domain.model.User;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final AuthQueryFacade authQueryFacade;

    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        
        // 1. 휴대폰 번호 중복 체크
        if(userRepository.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "동일 휴대폰번호의 사용자가 이미 존재합니다.");
        }

        // 2. 본인 확인 및 계좌 인증 상태 검증
        if (!authQueryFacade.isIdentityVerified(request.getIdentityVerificationId())) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "본인 확인이 완료되지 않았습니다.");
        }
        
        if (!authQueryFacade.isBankAccountVerified(request.getBankAccountVerificationId())) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "계좌 인증이 완료되지 않았습니다.");
        }

        // 3. 사용자 엔티티 생성
        User user = User.builder()
                .name(request.getName())
                .phoneNumber(request.getPhoneNumber())
                .onboardingStatus(OnboardingStatus.PENDING)
                .identityVerificationId(request.getIdentityVerificationId())
                .bankAccountVerificationId(request.getBankAccountVerificationId())
                .bankUserId(request.getBankUserId())
                .build();
                
        User savedUser = userRepository.save(user);

        // 4. 응답 반환
        return UserResponse.builder()
                .userId(savedUser.getId())
                .name(savedUser.getName())
                .phoneNumber(savedUser.getPhoneNumber())
                .onboardingStatus(savedUser.getOnboardingStatus().name())
                .build();
    }

    @Transactional(readOnly = true)
    public UserBasicInfoResponse getUserBasicInfo(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        return UserBasicInfoResponse.builder()
                .userId(user.getId())
                .name(user.getName())
                .phoneNumber(user.getPhoneNumber())
                .salaryAmount(user.getSalaryAmount())
                .salaryDay(user.getSalaryDay())
                .onboardingStatus(user.getOnboardingStatus().name())
                .build();
    }

    @Transactional
    public UpdateUserResponse updateUser(Long userId, UpdateUserRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        user.updateInfo(request.getName(), request.getSalaryAmount(), request.getSalaryDay());

        return UpdateUserResponse.builder()
                .userId(user.getId())
                .name(user.getName())
                .salaryAmount(user.getSalaryAmount())
                .salaryDay(user.getSalaryDay())
                .updatedAt(user.getUpdatedAt())
                .build();
    }

    @Transactional
    public void updateOnboardingStatus(Long userId, OnboardingStatus status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
        user.updateOnboardingStatus(status);
    }
}
