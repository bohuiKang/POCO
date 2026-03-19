package com.poco.core.certificate.api.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class VerifyPinRequest {
    @NotBlank(message = "인증서 PIN은 필수 입력값입니다.")
    @Size(min = 6, max = 6, message = "인증서 PIN은 6자리여야 합니다.")
    private String pin;

    @NotBlank(message = "인증 후 수행할 대상 액션(targetAction)은 필수 입력값입니다.")
    private String targetAction;
}
