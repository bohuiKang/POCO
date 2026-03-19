package com.poco.core.mydata.domain.model;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Entity
@Getter
@Table(name = "financial_institutions")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class FinancialInstitution {

    @Id
    @Column(name = "institution_id", length = 100)
    private String institutionId;

    @Column(name = "institution_name", nullable = false, length = 100)
    private String institutionName;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "financial_institution_integration_types",
            joinColumns = @JoinColumn(name = "institution_id"))
    @Column(name = "integration_type", length = 30)
    private List<String> integrationTypes;

    @Builder
    public FinancialInstitution(String institutionId, String institutionName, List<String> integrationTypes) {
        this.institutionId = institutionId;
        this.institutionName = institutionName;
        this.integrationTypes = integrationTypes;
    }
}
