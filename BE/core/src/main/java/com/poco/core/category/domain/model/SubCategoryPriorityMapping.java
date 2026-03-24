package com.poco.core.category.domain.model;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Getter
@Table(name = "sub_category_priority_mappings", schema = "poco_core")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
public class SubCategoryPriorityMapping {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "sub_category_priority_mapping_id")
    private Long subCategoryPriorityMappingId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sub_category_id", nullable = false)
    private SubCategory subCategory;

    @Column(nullable = false)
    private Integer priorityNo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private MappingType mappingType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "main_category_id")
    private MainCategory mainCategory;

    @Column(length = 100)
    private String specialRuleCode;

    @CreatedDate
    @Column(updatable = false, nullable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public enum MappingType {
        MAIN_CATEGORY, SPECIAL_RULE
    }

    @Builder
    public SubCategoryPriorityMapping(SubCategory subCategory, Integer priorityNo, MappingType mappingType, MainCategory mainCategory, String specialRuleCode) {
        this.subCategory = subCategory;
        this.priorityNo = priorityNo;
        this.mappingType = mappingType;
        this.mainCategory = mainCategory;
        this.specialRuleCode = specialRuleCode;
    }
}
