package com.poco.core.onboarding.api.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ConsentTypeResponse {
    private String consentType;
    private String title;
    private boolean required;
}
