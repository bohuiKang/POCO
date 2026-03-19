package com.poco.core.report.domain.repository;

import com.poco.core.report.domain.model.ReportItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportItemRepository extends JpaRepository<ReportItem, Long> {
    Page<ReportItem> findAllByReportReportId(Long reportId, Pageable pageable);
}
