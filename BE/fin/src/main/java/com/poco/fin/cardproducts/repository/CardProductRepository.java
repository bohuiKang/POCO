package com.poco.fin.cardproducts.repository;

import com.poco.fin.cardproducts.domain.CardProduct;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CardProductRepository extends JpaRepository<CardProduct, Long> {
    Page<CardProduct> findByStatus(String status, Pageable pageable);
}
