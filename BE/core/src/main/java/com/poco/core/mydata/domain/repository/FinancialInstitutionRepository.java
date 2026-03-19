package com.poco.core.mydata.domain.repository;

import com.poco.core.mydata.domain.model.FinancialInstitution;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FinancialInstitutionRepository extends JpaRepository<FinancialInstitution, String> {

    List<FinancialInstitution> findByIntegrationTypesContaining(String integrationType);
}
