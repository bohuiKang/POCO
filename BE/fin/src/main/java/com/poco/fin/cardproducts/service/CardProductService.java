package com.poco.fin.cardproducts.service;

import com.poco.fin.cardproducts.domain.CardProduct;
import com.poco.fin.cardproducts.domain.CardProductBenefit;
import com.poco.fin.cardproducts.dto.CardProductResponse;
import com.poco.fin.cardproducts.dto.CreateCardProductRequest;
import com.poco.fin.cardproducts.dto.UpdateCardProductRequest;
import com.poco.fin.cardproducts.repository.CardProductRepository;
import com.poco.fin.global.exception.ErrorCode;
import com.poco.fin.global.exception.FinException;
import com.poco.fin.global.response.PageResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class CardProductService {

    private final CardProductRepository cardProductRepository;

    @Transactional(readOnly = true)
    public PageResponse<CardProductResponse> listCardProducts(String status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        String resolvedStatus = (status != null) ? status : "ACTIVE";
        return PageResponse.from(
                cardProductRepository.findByStatus(resolvedStatus, pageable)
                        .map(CardProductResponse::from)
        );
    }

    @Transactional(readOnly = true)
    public CardProductResponse getCardProduct(Long cardProductId) {
        return cardProductRepository.findById(cardProductId)
                .map(CardProductResponse::from)
                .orElseThrow(() -> new FinException(ErrorCode.CARD_PRODUCT_NOT_FOUND));
    }

    @Transactional
    public CardProductResponse createCardProduct(CreateCardProductRequest request) {
        CardProduct product = CardProduct.builder()
                .cardIssuerCode(request.cardIssuerCode())
                .cardIssuerName(request.cardIssuerName())
                .cardName(request.cardName())
                .cardTypeCode(request.cardTypeCode())
                .cardTypeName(request.cardTypeName())
                .baselinePerformance(request.baselinePerformance())
                .maxBenefitLimit(request.maxBenefitLimit())
                .cardDescription(request.cardDescription())
                .build();

        if (request.benefits() != null) {
            request.benefits().forEach(b -> product.addBenefit(
                    CardProductBenefit.builder()
                            .cardProduct(product)
                            .benefitName(b.benefitName())
                            .benefitCategoryName(b.benefitCategoryName())
                            .discountRate(b.discountRate())
                            .benefitLimitAmount(b.benefitLimitAmount())
                            .conditionText(b.conditionText())
                            .displayOrder(b.displayOrder())
                            .build()
            ));
        }

        return CardProductResponse.from(cardProductRepository.save(product));
    }

    @Transactional
    public CardProductResponse updateCardProduct(Long cardProductId, UpdateCardProductRequest request) {
        CardProduct product = cardProductRepository.findById(cardProductId)
                .orElseThrow(() -> new FinException(ErrorCode.CARD_PRODUCT_NOT_FOUND));
        product.update(request.cardName(), request.baselinePerformance(),
                request.maxBenefitLimit(), request.cardDescription(), request.status());
        return CardProductResponse.from(product);
    }
}
