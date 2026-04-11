package com.poco.core.auth.api.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class CreateIdentityVerificationRequest {

    @NotBlank(message = "이름은 필수 입력값입니다.")
    @Size(max = 100, message = "이름은 100자를 초과할 수 없습니다.")
    private String name;

    @NotBlank(message = "휴대폰 번호는 필수 입력값입니다.")
    @Size(max = 20, message = "휴대폰 번호는 20자를 초과할 수 없습니다.")
    private String phoneNumber;

    @Size(max = 255, message = "브라우저 토큰은 255자를 초과할 수 없습니다.")
    private String browserToken;
}
