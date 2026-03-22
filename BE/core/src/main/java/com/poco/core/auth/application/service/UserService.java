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
import com.poco.core.global.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final AuthQueryFacade authQueryFacade;
    private final JwtTokenProvider jwtTokenProvider;

    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        
        // 1. 휴대폰 번호 중복 체크
        if(userRepository.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "동일 휴대폰번호ของ 사용자가 이미 존재합니다.");
        }

        // 2. 본인 확인 상태 검증 (VERIFIED 여부)
        if (!authQueryFacade.isIdentityVerified(request.getIdentityVerificationId())) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "본인 확인이 완료되지 않았습니다.");
        }

        // 3. 사용자 엔티티 생성 (bankUserId 는 Phase 2 인증서 발급 이후 연결)
        User user = User.builder()
                .name(request.getName())
                .phoneNumber(request.getPhoneNumber())
                .onboardingStatus(OnboardingStatus.PENDING)
                .identityVerificationId(request.getIdentityVerificationId())
                .build();
                
        User savedUser = userRepository.save(user);

        // 4. 토큰 생성 (Phase 1 가입 직후는 PIN 미인증 상태이므로 Level 1 토큰 발급)
        String accessToken = jwtTokenProvider.createLevel1AccessToken(savedUser.getUserId());
        String refreshToken = jwtTokenProvider.createRefreshToken(savedUser.getUserId());

        // 5. 응답 반환
        return UserResponse.builder()
                .userId(savedUser.getUserId())
                .name(savedUser.getName())
                .phoneNumber(savedUser.getPhoneNumber())
                .onboardingStatus(savedUser.getOnboardingStatus().name())
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .build();
    }

    @Transactional(readOnly = true)
    public UserBasicInfoResponse getUserBasicInfo(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        return UserBasicInfoResponse.builder()
                .userId(user.getUserId())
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

        // 급여 정보가 모두 설정된 경우 온보딩 상태를 업데이트 (마이데이터 연동 완료 상태인 경우만)
        if (request.getSalaryAmount() != null && request.getSalaryDay() != null) {
            if (user.getOnboardingStatus() == OnboardingStatus.MY_DATA_CONNECTED) {
                user.updateOnboardingStatus(OnboardingStatus.SALARY_SET);
            }
        }

        return UpdateUserResponse.builder()
                .userId(user.getUserId())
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
        userRepository.save(user); // 명시적 저장
    }
}
