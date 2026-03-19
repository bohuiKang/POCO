package com.poco.core.category.domain.repository;

import com.poco.core.category.domain.model.SubCategory;
import com.poco.core.category.domain.model.SubCategoryPriorityMapping;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SubCategoryPriorityMappingRepository extends JpaRepository<SubCategoryPriorityMapping, Long> {
    Optional<SubCategoryPriorityMapping> findFirstBySubCategoryAndPriorityNo(SubCategory subCategory, Integer priorityNo);
}
