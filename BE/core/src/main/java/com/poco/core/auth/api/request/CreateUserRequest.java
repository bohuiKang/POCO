package com.poco.core.auth.api.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class CreateUserRequest {

    @NotBlank(message = "이름은 필수 입력값입니다.")
    @Size(max = 100, message = "이름은 100자를 초과할 수 없습니다.")
    private String name;

    @NotBlank(message = "휴대폰 번호는 필수 입력값입니다.")
    @Size(max = 20, message = "휴대폰 번호는 20자를 초과할 수 없습니다.")
    private String phoneNumber;

    @NotNull(message = "완료된 본인 확인 식별자는 필수입니다.")
    private Long identityVerificationId;

    @NotNull(message = "완료된 1원 송금 인증 식별자는 필수입니다.")
    private Long bankAccountVerificationId;

    @NotNull(message = "은행 사용자 식별자는 필수입니다.")
    private Long bankUserId;
}
