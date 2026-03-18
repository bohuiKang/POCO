package com.poco.core.auth.application.service;

import com.poco.core.auth.api.facade.AuthQueryFacade;
import com.poco.core.auth.api.request.CreateUserRequest;
import com.poco.core.auth.api.request.UpdateUserRequest;
import com.poco.core.auth.api.response.UpdateUserResponse;
import com.poco.core.auth.api.response.UserBasicInfoResponse;
import com.poco.core.auth.api.response.UserResponse;
import com.poco.core.auth.api.common.OnboardingStatus;
import com.poco.core.auth.domain.model.User;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @InjectMocks
    private UserService userService;

    @Mock
    private UserRepository userRepository;

    @Mock
    private AuthQueryFacade authQueryFacade;

    @Test
    @DisplayName("사용자 생성 성공")
    void createUser_success() {
        // given
        CreateUserRequest request = new CreateUserRequest();
        setField(request, "name", "홍길동");
        setField(request, "phoneNumber", "01012345678");
        setField(request, "identityVerificationId", 101L);
        setField(request, "bankAccountVerificationId", 201L);

        given(userRepository.existsByPhoneNumber("01012345678")).willReturn(false);
        given(authQueryFacade.isIdentityVerified(101L)).willReturn(true);
        given(authQueryFacade.isBankAccountVerified(201L)).willReturn(true);

        User savedUser = User.builder()
                .name("홍길동")
                .phoneNumber("01012345678")
                .onboardingStatus(OnboardingStatus.PENDING)
                .identityVerificationId(101L)
                .bankAccountVerificationId(201L)
                .build();
        given(userRepository.save(any(User.class))).willReturn(savedUser);

        // when
        UserResponse response = userService.createUser(request);

        // then
        assertThat(response.getName()).isEqualTo("홍길동");
        assertThat(response.getPhoneNumber()).isEqualTo("01012345678");
        assertThat(response.getOnboardingStatus()).isEqualTo("PENDING");
    }

    @Test
    @DisplayName("중복 휴대폰번호로 사용자 생성 시 예외 발생")
    void createUser_duplicatePhoneNumber_throwsException() {
        // given
        CreateUserRequest request = new CreateUserRequest();
        setField(request, "name", "홍길동");
        setField(request, "phoneNumber", "01012345678");

        given(userRepository.existsByPhoneNumber("01012345678")).willReturn(true);

        // when & then
        assertThatThrownBy(() -> userService.createUser(request))
                .isInstanceOf(CustomException.class)
                .satisfies(ex -> assertThat(((CustomException) ex).getErrorCode()).isEqualTo(ErrorCode.INVALID_INPUT_VALUE));
    }

    @Test
    @DisplayName("본인 확인 미완료 시 사용자 생성 실패")
    void createUser_identityNotVerified_throwsException() {
        // given
        CreateUserRequest request = new CreateUserRequest();
        setField(request, "phoneNumber", "01012345678");
        setField(request, "identityVerificationId", 101L);

        given(userRepository.existsByPhoneNumber("01012345678")).willReturn(false);
        given(authQueryFacade.isIdentityVerified(101L)).willReturn(false);

        // when & then
        assertThatThrownBy(() -> userService.createUser(request))
                .isInstanceOf(CustomException.class)
                .hasMessageContaining("본인 확인이 완료되지 않았습니다.");
    }

    @Test
    @DisplayName("계좌 인증 미완료 시 사용자 생성 실패")
    void createUser_bankAccountNotVerified_throwsException() {
        // given
        CreateUserRequest request = new CreateUserRequest();
        setField(request, "phoneNumber", "01012345678");
        setField(request, "identityVerificationId", 101L);
        setField(request, "bankAccountVerificationId", 201L);

        given(userRepository.existsByPhoneNumber("01012345678")).willReturn(false);
        given(authQueryFacade.isIdentityVerified(101L)).willReturn(true);
        given(authQueryFacade.isBankAccountVerified(201L)).willReturn(false);

        // when & then
        assertThatThrownBy(() -> userService.createUser(request))
                .isInstanceOf(CustomException.class)
                .hasMessageContaining("계좌 인증이 완료되지 않았습니다.");
    }

    @Test
    @DisplayName("사용자 기본 정보 조회 성공")
    void getUserBasicInfo_success() {
        // given
        User user = User.builder()
                .name("홍길동")
                .phoneNumber("01012345678")
                .onboardingStatus(OnboardingStatus.PENDING)
                .identityVerificationId(101L)
                .bankAccountVerificationId(201L)
                .build();
        given(userRepository.findById(1L)).willReturn(Optional.of(user));

        // when
        UserBasicInfoResponse response = userService.getUserBasicInfo(1L);

        // then
        assertThat(response.getName()).isEqualTo("홍길동");
        assertThat(response.getPhoneNumber()).isEqualTo("01012345678");
    }

    @Test
    @DisplayName("존재하지 않는 사용자 조회 시 예외 발생")
    void getUserBasicInfo_notFound_throwsException() {
        // given
        given(userRepository.findById(999L)).willReturn(Optional.empty());

        // when & then
        assertThatThrownBy(() -> userService.getUserBasicInfo(999L))
                .isInstanceOf(CustomException.class)
                .satisfies(ex -> assertThat(((CustomException) ex).getErrorCode()).isEqualTo(ErrorCode.USER_NOT_FOUND));
    }

    @Test
    @DisplayName("사용자 정보 수정 성공")
    void updateUser_success() {
        // given
        User user = User.builder()
                .name("홍길동")
                .phoneNumber("01012345678")
                .onboardingStatus(OnboardingStatus.PENDING)
                .identityVerificationId(101L)
                .bankAccountVerificationId(201L)
                .build();
        given(userRepository.findById(1L)).willReturn(Optional.of(user));

        UpdateUserRequest request = new UpdateUserRequest();
        setField(request, "salaryAmount", 3800000L);
        setField(request, "salaryDay", 25);

        // when
        UpdateUserResponse response = userService.updateUser(1L, request);

        // then
        assertThat(response.getSalaryAmount()).isEqualTo(3800000L);
        assertThat(response.getSalaryDay()).isEqualTo(25);
    }

    // Reflection helper for setting private fields in no-args constructor DTOs
    private void setField(Object target, String fieldName, Object value) {
        try {
            var field = target.getClass().getDeclaredField(fieldName);
            field.setAccessible(true);
            field.set(target, value);
        } catch (Exception e) {
            throw new RuntimeException("Failed to set field: " + fieldName, e);
        }
    }
}
