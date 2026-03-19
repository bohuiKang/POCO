package com.poco.core.report.domain.repository;

import com.poco.core.report.domain.model.Report;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    Page<Report> findAllByUserIdOrderByReportYearMonthDesc(Long userId, Pageable pageable);
    Page<Report> findAllByUserIdAndReportTypeAndReportYearMonth(Long userId, String reportType, String yearMonth, Pageable pageable);
    Optional<Report> findByUserIdAndReportYearMonth(Long userId, String yearMonth);
    Optional<Report> findTopByUserIdOrderByReportYearMonthDesc(Long userId);
}
