package com.poco.fin.merchants.service;

import com.poco.fin.global.exception.ErrorCode;
import com.poco.fin.global.exception.FinException;
import com.poco.fin.merchants.domain.Merchant;
import com.poco.fin.merchants.dto.CreateMerchantRequest;
import com.poco.fin.merchants.dto.MerchantResponse;
import com.poco.fin.merchants.dto.UpdateMerchantRequest;
import com.poco.fin.merchants.repository.MerchantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RequiredArgsConstructor
@Service
public class MerchantService {

    private final MerchantRepository merchantRepository;

    @Transactional(readOnly = true)
    public List<MerchantResponse> listMerchants(Long categoryId) {
        List<Merchant> merchants = (categoryId != null)
                ? merchantRepository.findByCategoryId(categoryId)
                : merchantRepository.findAll();
        return merchants.stream().map(MerchantResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public MerchantResponse getMerchant(Long merchantId) {
        return merchantRepository.findById(merchantId)
                .map(MerchantResponse::from)
                .orElseThrow(() -> new FinException(ErrorCode.MERCHANT_NOT_FOUND));
    }

    @Transactional
    public MerchantResponse createMerchant(CreateMerchantRequest request) {
        Merchant merchant = Merchant.builder()
                .categoryId(request.categoryId())
                .merchantName(request.merchantName())
                .build();
        return MerchantResponse.from(merchantRepository.save(merchant));
    }

    @Transactional
    public MerchantResponse updateMerchant(Long merchantId, UpdateMerchantRequest request) {
        Merchant merchant = merchantRepository.findById(merchantId)
                .orElseThrow(() -> new FinException(ErrorCode.MERCHANT_NOT_FOUND));
        merchant.update(request.categoryId(), request.merchantName());
        return MerchantResponse.from(merchant);
    }
}
