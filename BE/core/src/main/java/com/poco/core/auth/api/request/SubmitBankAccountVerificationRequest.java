package com.poco.core.auth.api.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class SubmitBankAccountVerificationRequest {

    @NotBlank(message = "인증값은 필수입니다.")
    @Size(max = 50)
    private String verificationCode;
}
