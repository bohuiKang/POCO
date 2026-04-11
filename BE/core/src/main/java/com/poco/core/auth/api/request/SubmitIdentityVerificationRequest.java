package com.poco.core.auth.api.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Schema(description = "본인 확인 인증번호 제출 요청")
public class SubmitIdentityVerificationRequest {

    @NotBlank(message = "인증번호는 필수입니다.")
    @Schema(description = "인증번호 (6자리)", example = "123456")
    private String verificationCode;

    @Builder
    public SubmitIdentityVerificationRequest(String verificationCode) {
        this.verificationCode = verificationCode;
    }
}
