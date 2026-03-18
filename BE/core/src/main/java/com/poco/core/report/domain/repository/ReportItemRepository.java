package com.poco.core.report.domain.repository;

import com.poco.core.report.domain.model.ReportItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReportItemRepository extends JpaRepository<ReportItem, Long> {
    List<ReportItem> findAllByReportReportId(Long reportId);
}
