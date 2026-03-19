package com.poco.core.report.application.service;

import com.poco.core.global.response.PaginationResponse;
import com.poco.core.report.api.response.ReportItemResponse;
import com.poco.core.report.domain.model.Report;
import com.poco.core.report.domain.model.ReportItem;
import com.poco.core.report.domain.repository.ReportItemRepository;
import com.poco.core.report.domain.repository.ReportRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportService {

    private final ReportRepository reportRepository;
    private final ReportItemRepository reportItemRepository;

    public PaginationResponse<ReportItemResponse> getReportItems(Long userId, String reportIdStr, Pageable pageable) {
        Report report = getReportByIdInternal(userId, reportIdStr);
        return PaginationResponse.from(reportItemRepository.findAllByReportReportId(report.getReportId(), pageable)
                .map(item -> ReportItemResponse.builder()
                        .reportItemId(item.getReportItemId())
                        .itemCategory(item.getItemCategory())
                        .title(item.getTitle())
                        .content(item.getContent())
                        .build()));
    }

    public PaginationResponse<Report> getReports(Long userId, String reportType, String yearMonth, Pageable pageable) {
        Page<Report> page;
        if (reportType != null && yearMonth != null) {
            page = reportRepository.findAllByUserIdAndReportTypeAndReportYearMonth(userId, reportType, yearMonth, pageable);
        } else {
            page = reportRepository.findAllByUserIdOrderByReportYearMonthDesc(userId, pageable);
        }
        return PaginationResponse.from(page);
    }

    public Report getReportByMonth(Long userId, String yearMonth) {
        return reportRepository.findByUserIdAndReportYearMonth(userId, yearMonth)
                .orElseGet(() -> reportRepository.findTopByUserIdOrderByReportYearMonthDesc(userId)
                        .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND)));
    }


    public Report getReportById(Long userId, String reportId) {
        return getReportByIdInternal(userId, reportId);
    }

    private Report getReportByIdInternal(Long userId, String reportId) {
        // ID 형식: monthly-YYYYMM or actual Long ID
        if (reportId.contains("-")) {
            String yearMonth = reportId.split("-")[1];
            return reportRepository.findByUserIdAndReportYearMonth(userId, yearMonth)
                    .orElseGet(() -> reportRepository.findTopByUserIdOrderByReportYearMonthDesc(userId)
                            .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND)));
        } else {
            Long id = Long.parseLong(reportId);
            Report report = reportRepository.findById(id)
                    .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));
            if (!report.getUserId().equals(userId)) {
                throw new CustomException(ErrorCode.DATA_NOT_FOUND);
            }
            return report;
        }
    }
}
