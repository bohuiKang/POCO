package com.poco.core.onboarding.application.service;

import com.poco.core.onboarding.api.response.ConsentTypeResponse;
import com.poco.core.onboarding.api.response.UserConsentResponse;
import com.poco.core.onboarding.domain.model.UserConsent;
import com.poco.core.onboarding.domain.repository.UserConsentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ConsentService {

    private final UserConsentRepository userConsentRepository;

    private static final List<ConsentTypeResponse> CONSENT_TYPES = List.of(
            new ConsentTypeResponse("MY_DATA_REQUIRED", "마이데이터 필수 동의", true),
            new ConsentTypeResponse("OPENBANKING_REQUIRED", "오픈뱅킹 필수 동의", true),
            new ConsentTypeResponse("MARKETING_OPTIONAL", "마케팅 활용 선택 동의", false)
    );

    public List<ConsentTypeResponse> getConsentTypes() {
        return CONSENT_TYPES;
    }

    public List<UserConsentResponse> getUserConsents(Long userId) {
        return userConsentRepository.findAllByUserId(userId).stream()
                .map(UserConsentResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserConsentResponse updateUserConsent(Long userId, String consentType, boolean agreed) {
        UserConsent consent = userConsentRepository.findByUserIdAndConsentType(userId, consentType)
                .orElseGet(() -> UserConsent.builder()
                        .userId(userId)
                        .consentType(consentType)
                        .agreed(agreed)
                        .build());

        consent.updateAgreement(agreed);
        UserConsent saved = userConsentRepository.save(consent);
        return UserConsentResponse.from(saved);
    }
}
