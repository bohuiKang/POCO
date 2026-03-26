package com.poco.core.transaction.application.service;

import com.poco.core.category.domain.model.SubCategory;
import com.poco.core.category.domain.model.SubCategoryPriorityMapping;
import com.poco.core.category.domain.repository.SubCategoryPriorityMappingRepository;
import com.poco.core.category.domain.repository.SubCategoryRepository;
import com.poco.core.account.domain.repository.AccountRepository;
import lombok.Builder;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TransactionClassificationService {

    private final SubCategoryRepository subCategoryRepository;
    private final SubCategoryPriorityMappingRepository priorityMappingRepository;
    private final AccountRepository accountRepository;

    @Getter
    @Builder
    public static class ClassificationResult {
        private final Long mainCategoryId;
        private final Long subCategoryId;
        private final boolean isReflectedInSpending;
    }

    /**
     * 은행/카드사로부터 넘어온 데이터를 바탕으로 하드매핑 테이블 및 등록 계좌 정보를 참조하여 분류합니다.
     */
    public ClassificationResult classify(String bankCategoryName, Long bankUserId, String targetAccountNo) {
        // 0. 내 계좌 이체 여부 우선 확인 (송금 대상 계좌가 사용자의 등록 계좌인 경우)
        if (targetAccountNo != null && !targetAccountNo.isBlank() && bankUserId != null) {
            if (accountRepository.existsByBankUserIdAndAccountNo(bankUserId, targetAccountNo)) {
                log.info("Internal transfer detected: bankUserId={}, targetAccountNo={}", bankUserId, targetAccountNo);
                return ClassificationResult.builder()
                        .mainCategoryId(5L) // 저축/투자 (임시 고정 ID, 필요시 상수로 관리)
                        .subCategoryId(20L) // 예적금/내계좌이체
                        .isReflectedInSpending(false) // 지출에서 제외
                        .build();
            }
        }

        if (bankCategoryName == null || bankCategoryName.isBlank()) {
            return defaultResult();
        }

        // 1. SubCategory 매칭
        Optional<SubCategory> subCategoryOpt = subCategoryRepository.findByCategoryName(bankCategoryName);
        if (subCategoryOpt.isEmpty()) {
            log.warn("Matching SubCategory not found for bank category: {}", bankCategoryName);
            return defaultResult();
        }

        SubCategory subCategory = subCategoryOpt.get();

        // 2. 우선순위 1번 매핑 조회
        Optional<SubCategoryPriorityMapping> mappingOpt = priorityMappingRepository
                .findFirstBySubCategoryAndPriorityNo(subCategory, 1);

        if (mappingOpt.isEmpty()) {
            log.warn("Priority 1 mapping not found for sub category: {}, falling back to default main category.", subCategory.getCategoryName());
            return ClassificationResult.builder()
                    .mainCategoryId(subCategory.getMainCategory().getMainCategoryId())
                    .subCategoryId(subCategory.getSubCategoryId())
                    .isReflectedInSpending(true)
                    .build();
        }

        SubCategoryPriorityMapping mapping = mappingOpt.get();

        // 3. 매핑 타입별 처리
        if (mapping.getMappingType() == SubCategoryPriorityMapping.MappingType.MAIN_CATEGORY) {
            return ClassificationResult.builder()
                    .mainCategoryId(mapping.getMainCategory().getMainCategoryId())
                    .subCategoryId(subCategory.getSubCategoryId())
                    .isReflectedInSpending(true)
                    .build();
        } else if (mapping.getMappingType() == SubCategoryPriorityMapping.MappingType.SPECIAL_RULE) {
            // 특별 규칙 처리 (예: '제외' 등)
            boolean reflected = !"제외".equals(mapping.getSpecialRuleCode());
            return ClassificationResult.builder()
                    .mainCategoryId(null) // 특별 규칙인 경우 메인 카테고리가 없을 수 있음
                    .subCategoryId(subCategory.getSubCategoryId())
                    .isReflectedInSpending(reflected)
                    .build();
        }

        return defaultResult(subCategory.getSubCategoryId());
    }

    private ClassificationResult defaultResult() {
        return ClassificationResult.builder()
                .mainCategoryId(null)
                .subCategoryId(null)
                .isReflectedInSpending(true)
                .build();
    }

    private ClassificationResult defaultResult(Long subCategoryId) {
        return ClassificationResult.builder()
                .mainCategoryId(null)
                .subCategoryId(subCategoryId)
                .isReflectedInSpending(true)
                .build();
    }
}
