package com.poco.core.report.application.service;

import com.poco.core.global.response.PaginationResponse;
import com.poco.core.report.api.response.ReportItemResponse;
import com.poco.core.report.domain.model.Report;
import com.poco.core.report.domain.repository.ReportItemRepository;
import com.poco.core.report.domain.repository.ReportRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.report.infrastructure.client.AiReportClient;
import com.poco.core.report.domain.model.ReportItem;
import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.transaction.domain.repository.TransactionRepository;
import com.poco.core.budget.domain.model.Budget;
import com.poco.core.budget.domain.repository.BudgetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;


@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportService {

    private final ReportRepository reportRepository;
    private final ReportItemRepository reportItemRepository;
    private final AiReportClient aiReportClient;
    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;

    @Transactional
    public Report generateMonthlyReport(Long userId, String yearMonth) {
        // 이미 해당 월의 리포트가 있는지 확인
        reportRepository.findByUserIdAndReportYearMonth(userId, yearMonth)
                .ifPresent(r -> {
                    throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "이미 해당 월의 리포트가 존재합니다.");
                });

        YearMonth ym = YearMonth.parse(yearMonth, DateTimeFormatter.ofPattern("yyyyMM"));
        LocalDateTime startDateTime = ym.atDay(1).atStartOfDay();
        LocalDateTime endDateTime = ym.atEndOfMonth().atTime(23, 59, 59);

        // 전월 기간 계산
        LocalDateTime prevStartDateTime = startDateTime.minusMonths(1);
        LocalDateTime prevEndDateTime = prevStartDateTime.toLocalDate().withDayOfMonth(prevStartDateTime.toLocalDate().lengthOfMonth()).atTime(23, 59, 59);

        // 1. DB에서 사용자 지출 내역 및 예산 조회
        List<Transaction> currentMonthTx = transactionRepository.findAllByUserIdAndTransactionAtBetweenOrderByTransactionAtDesc(userId, startDateTime, endDateTime);
        List<Transaction> prevMonthTx = transactionRepository.findAllByUserIdAndTransactionAtBetweenOrderByTransactionAtDesc(userId, prevStartDateTime, prevEndDateTime);
        List<Budget> budgets = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, yearMonth);

        // 필터링: 소비로 반영되는 지출만
        List<Transaction> currentSpendings = currentMonthTx.stream()
                .filter(Transaction::isReflectedInSpending)
                .filter(t -> t.getTransactionAmount() != null && t.getTransactionAmount().compareTo(BigDecimal.ZERO) > 0)
                .collect(Collectors.toList());

        List<Transaction> prevSpendings = prevMonthTx.stream()
                .filter(Transaction::isReflectedInSpending)
                .filter(t -> t.getTransactionAmount() != null && t.getTransactionAmount().compareTo(BigDecimal.ZERO) > 0)
                .collect(Collectors.toList());

        // 2. 총 지출 합계 계산
        int currentSpendTotal = currentSpendings.stream()
                .map(t -> t.getTransactionAmount().intValue())
                .reduce(0, Integer::sum);
        
        int prevSpendTotal = prevSpendings.stream()
                .map(t -> t.getTransactionAmount().intValue())
                .reduce(0, Integer::sum);

        double totalMomChange = prevSpendTotal == 0 ? 0.0 : ((double)(currentSpendTotal - prevSpendTotal) / prevSpendTotal) * 100.0;

        // 3. 대분류별 지출 및 예산 통계
        Map<Long, Integer> categorySpendMap = currentSpendings.stream()
                .filter(t -> t.getMainCategoryId() != null)
                .collect(Collectors.groupingBy(Transaction::getMainCategoryId, Collectors.summingInt(t -> t.getTransactionAmount().intValue())));

        Map<Long, Integer> prevCategorySpendMap = prevSpendings.stream()
                .filter(t -> t.getMainCategoryId() != null)
                .collect(Collectors.groupingBy(Transaction::getMainCategoryId, Collectors.summingInt(t -> t.getTransactionAmount().intValue())));

        Map<Long, Budget> budgetMap = budgets.stream()
                .collect(Collectors.toMap(Budget::getMainCategoryId, b -> b));

        List<AiReportClient.AiMonthlyReportRequest.MainCategory> mainCategoryList = categorySpendMap.entrySet().stream()
                .map(entry -> {
                    Long catId = entry.getKey();
                    int spend = entry.getValue();
                    int prevSpend = prevCategorySpendMap.getOrDefault(catId, 0);
                    double catMomChange = prevSpend == 0 ? 0.0 : ((double)(spend - prevSpend) / prevSpend) * 100.0;
                    double ratio = currentSpendTotal == 0 ? 0.0 : ((double) spend / currentSpendTotal) * 100.0;

                    Double budgetUsage = null;
                    if (budgetMap.containsKey(catId)) {
                        int target = budgetMap.get(catId).getTargetAmount().intValue();
                        if (target > 0) {
                            budgetUsage = ((double) spend / target) * 100.0;
                        }
                    }

                    return AiReportClient.AiMonthlyReportRequest.MainCategory.builder()
                            .categoryId(catId.intValue())
                            .categoryName("카테고리-" + catId) // TODO: 실제 이름 조인 필요 시 리포지토리 연동
                            .spendAmount(spend)
                            .spendRatio(ratio)
                            .budgetUsageRate(budgetUsage)
                            .momChangeRate(catMomChange)
                            .build();
                })
                .collect(Collectors.toList());

        // 4. 소분류별 Top 지출
        List<AiReportClient.AiMonthlyReportRequest.TopSubCategory> topSubCategoryList = currentSpendings.stream()
                .filter(t -> t.getSubCategoryId() != null)
                .collect(Collectors.groupingBy(
                        t -> t.getSubCategoryId() + "|" + t.getMainCategoryId() + "|" + (t.getMerchantName() != null ? t.getMerchantName() : "기타"), 
                        Collectors.summingInt(t -> t.getTransactionAmount().intValue())
                ))
                .entrySet().stream()
                .sorted((e1, e2) -> e2.getValue().compareTo(e1.getValue()))
                .limit(5)
                .map(entry -> {
                    String[] parts = entry.getKey().split("\\|");
                    return AiReportClient.AiMonthlyReportRequest.TopSubCategory.builder()
                            .mainCategoryId(Integer.parseInt(parts[1]))
                            .subCategoryName(parts[2]) // 가맹점명을 소분류 이름처럼 활용
                            .spendAmount(entry.getValue())
                            .rank(0) // 추후 매핑 시 인덱스 기반으로 할당 가능
                            .build();
                })
                .collect(Collectors.toList());

        // 5. 계좌별 통계 (간소화)
        List<AiReportClient.AiMonthlyReportRequest.AccountStatus> accountStatusList = currentSpendings.stream()
                .filter(t -> t.getAccountId() != null)
                .collect(Collectors.groupingBy(Transaction::getAccountId, Collectors.summingInt(t -> t.getTransactionAmount().intValue())))
                .entrySet().stream()
                .map(entry -> AiReportClient.AiMonthlyReportRequest.AccountStatus.builder()
                        .accountId(String.valueOf(entry.getKey()))
                        .accountName("계좌-" + entry.getKey())
                        .spendAmount(entry.getValue())
                        .spendRatio(currentSpendTotal == 0 ? 0.0 : ((double) entry.getValue() / currentSpendTotal) * 100.0)
                        .build())
                .collect(Collectors.toList());


        // 최종 AI 서버 요청 객체 완성
        AiReportClient.AiMonthlyReportRequest request = AiReportClient.AiMonthlyReportRequest.builder()
                .userId(String.valueOf(userId))
                .reportYearMonth(yearMonth)
                .totalSummary(AiReportClient.AiMonthlyReportRequest.TotalSummary.builder()
                        .currentMonthSpend(currentSpendTotal)
                        .previousMonthSpend(prevSpendTotal)
                        .momChangeRate(totalMomChange)
                        .build())
                .mainCategories(mainCategoryList)
                .topSubCategories(topSubCategoryList)
                .accountStatus(accountStatusList)
                .abnormalSignals(Collections.emptyList()) // AI가 직접 판단하도록 넘김
                .build();

        // 6. AI 서버에 리포트 생성 요청
        AiReportClient.AiMonthlyReportResponse aiResponse = aiReportClient.generateMonthlyReport(request);

        // 7. 응답 데이터를 기반으로 Report 엔티티 생성
        Report report = Report.builder()
                .userId(userId)
                .reportYearMonth(yearMonth)
                .reportType("MONTHLY")
                .periodStartDate(ym.atDay(1))
                .periodEndDate(ym.atEndOfMonth())
                .totalIncome(BigDecimal.ZERO) 
                .totalExpense(BigDecimal.valueOf(currentSpendTotal)) 
                .remainingAmount(BigDecimal.ZERO)
                .summaryText(aiResponse.getSummary())
                .build();
        
        Report savedReport = reportRepository.save(report);

        // 8. AI 응답의 인사이트, 리스크, 액션을 ReportItem으로 저장
        saveReportItems(savedReport, "INSIGHT", aiResponse.getInsights());
        saveReportItems(savedReport, "RISK", aiResponse.getRisks());
        saveReportItems(savedReport, "ACTION", aiResponse.getActions());

        return savedReport;
    }

    private void saveReportItems(Report report, String category, List<String> contents) {
        if (contents == null) return;
        for (String content : contents) {
            ReportItem item = ReportItem.builder()
                    .report(report)
                    .itemCategory(category)
                    .title(category + " 분석 결과") 
                    .content(content)
                    .build();
            reportItemRepository.save(item);
        }
    }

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
