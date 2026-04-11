package com.poco.core.cardrecommendation.domain.repository;

import com.poco.core.cardrecommendation.domain.model.CardProduct;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface CardProductRepository extends JpaRepository<CardProduct, Long> {
    @Query("SELECT cp FROM CardProduct cp JOIN FETCH cp.benefits")
    List<CardProduct> findAllWithBenefits();

    Page<CardProduct> findAllByBenefitsBenefitCategoryNameContaining(String categoryName, Pageable pageable);
}
