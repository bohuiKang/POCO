package com.poco.core.report.domain.repository;

import com.poco.core.report.domain.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findAllByUserIdOrderByReportYearMonthDesc(Long userId);
    Optional<Report> findByUserIdAndReportYearMonth(Long userId, String yearMonth);
}
