package com.poco.core.auth.api.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class CreateSessionRequest {

    @NotNull(message = "사용자 식별자는 필수입니다.")
    private Long userId;

    @NotBlank(message = "인증서 PIN은 필수 입력값입니다.")
    @Size(min = 6, max = 6, message = "인증서 PIN은 6자리여야 합니다.")
    private String certificatePin;

    @Size(max = 255, message = "브라우저 토큰은 255자를 초과할 수 없습니다.")
    private String browserToken;

    private Long identityVerificationId;
}
