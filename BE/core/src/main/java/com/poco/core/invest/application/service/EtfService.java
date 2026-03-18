package com.poco.core.invest.application.service;

import com.poco.core.invest.api.response.EtfProductResponse;
import com.poco.core.invest.domain.model.EtfPriceHistory;
import com.poco.core.invest.domain.model.EtfProduct;
import com.poco.core.invest.domain.repository.EtfPriceHistoryRepository;
import com.poco.core.invest.domain.repository.EtfProductRepository;
import com.poco.core.global.error.exception.BaseException;
import com.poco.core.global.error.model.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EtfService {

    private final EtfProductRepository etfProductRepository;
    private final EtfPriceHistoryRepository etfPriceHistoryRepository;

    public List<EtfProductResponse> getAllEtfProducts() {
        return etfProductRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public EtfProductResponse getEtfProductDetail(Long etfProductId) {
        EtfProduct product = etfProductRepository.findById(etfProductId)
                .orElseThrow(() -> new BaseException(ErrorCode.NOT_FOUND));
        return mapToResponse(product);
    }

    public List<com.poco.core.invest.api.response.EtfPriceResponse> getEtfPriceHistory(Long etfProductId) {
        return etfPriceHistoryRepository.findAllByEtfProductEtfProductIdOrderByPriceDateDesc(etfProductId).stream()
                .map(p -> com.poco.core.invest.api.response.EtfPriceResponse.builder()
                        .priceDate(p.getPriceDate())
                        .closePrice(p.getClosePrice())
                        .build())
                .collect(Collectors.toList());
    }

    private EtfProductResponse mapToResponse(EtfProduct product) {
        BigDecimal latestPrice = etfPriceHistoryRepository
                .findAllByEtfProductEtfProductIdOrderByPriceDateDesc(product.getEtfProductId())
                .stream()
                .findFirst()
                .map(EtfPriceHistory::getClosePrice)
                .orElse(BigDecimal.ZERO);

        return EtfProductResponse.builder()
                .etfProductId(product.getEtfProductId())
                .ticker(product.getTicker())
                .productName(product.getProductName())
                .market(product.getMarket())
                .assetClass(product.getAssetClass())
                .latestClosePrice(latestPrice)
                .build();
    }
}
