package com.poco.fin.merchants.repository;

import com.poco.fin.merchants.domain.Merchant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MerchantRepository extends JpaRepository<Merchant, Long> {
    List<Merchant> findByCategoryId(Long categoryId);
}
