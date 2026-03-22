package com.poco.core.report.domain.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "report_items")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class ReportItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "report_item_id")
    private Long reportItemId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "report_id", nullable = false)
    private Report report;

    @Column(nullable = false, length = 30)
    private String itemCategory; // TOP_EXPENSE, SAVING_TIP, TREND_ANALYSIS

    @Column(nullable = false, length = 100)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String content;
}
