import com.poco.core.report.api.response.ReportItemResponse;
import com.poco.core.report.domain.model.Report;
import com.poco.core.report.domain.model.ReportItem;
import com.poco.core.report.domain.repository.ReportItemRepository;
import com.poco.core.report.domain.repository.ReportRepository;
import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.transaction.domain.repository.TransactionRepository;
import com.poco.core.global.error.exception.BaseException;
import com.poco.core.global.error.model.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportService {

    private final ReportRepository reportRepository;
    private final ReportItemRepository reportItemRepository;
    private final TransactionRepository transactionRepository;

    public List<ReportItemResponse> getReportItems(String reportId) {
        Report report = getReportById(reportId);
        return reportItemRepository.findAllByReportReportId(report.getReportId()).stream()
                .map(item -> ReportItemResponse.builder()
                        .reportItemId(item.getReportItemId())
                        .itemCategory(item.getItemCategory())
                        .title(item.getTitle())
                        .content(item.getContent())
                        .build())
                .collect(Collectors.toList());
    }

    public List<Report> getReports(Long userId) {
        return reportRepository.findAllByUserIdOrderByReportYearMonthDesc(userId);
    }

    @Transactional
    public Report getReportByMonth(Long userId, String yearMonth) {
        return reportRepository.findByUserIdAndReportYearMonth(userId, yearMonth)
                .orElseGet(() -> generateAndSaveReport(userId, yearMonth));
    }

    private Report generateAndSaveReport(Long userId, String yearMonth) {
        java.time.LocalDate startDate = java.time.LocalDate.parse(yearMonth + "01", java.time.format.DateTimeFormatter.ofPattern("yyyyMMdd"));
        java.time.LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        List<Transaction> transactions = transactionRepository.findAllByUserId(userId).stream()
                .filter(tx -> tx.getTransactionAt().toLocalDate().isAfter(startDate.minusDays(1)) &&
                              tx.getTransactionAt().toLocalDate().isBefore(endDate.plusDays(1)))
                .collect(java.util.stream.Collectors.toList());

        BigDecimal income = transactions.stream()
                .filter(tx -> tx.getTransactionKind().contains("DEPOSIT"))
                .map(Transaction::getTransactionAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal expense = transactions.stream()
                .filter(tx -> !tx.getTransactionKind().contains("DEPOSIT"))
                .filter(Transaction::isReflectedInSpending)
                .map(Transaction::getTransactionAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .abs();

        BigDecimal remaining = income.subtract(expense);

        Report report = Report.builder()
                .userId(userId)
                .reportYearMonth(yearMonth)
                .reportType("monthly")
                .periodStartDate(startDate)
                .periodEndDate(endDate)
                .totalIncome(income)
                .totalExpense(expense)
                .remainingAmount(remaining)
                .summaryText(String.format("%d월 소비 리포트입니다. 총 지출은 %,d원입니다.", startDate.getMonthValue(), expense.longValue()))
                .build();

        return reportRepository.save(report);
    }

    public Report getReportById(String reportId) {
        // ID 형식: monthly-YYYYMM
        String[] parts = reportId.split("-");
        if (parts.length < 2) throw new com.poco.core.global.error.exception.BaseException(com.poco.core.global.error.model.ErrorCode.INVALID_INPUT);
        
        String yearMonth = parts[1];
        // 여기서는 유저 식별을 위한 인증 정보가 필요하나, 현재는 임시로 처리 (실제 연동 시 Context에서 가져옴)
        // 일단 DB에서 조회 (ID 자체가 고유하면 좋겠지만, 현재는 yearMonth 기반)
        return reportRepository.findAll().stream()
                .filter(r -> r.getReportYearMonth().equals(yearMonth))
                .findFirst()
                .orElseThrow(() -> new com.poco.core.global.error.exception.BaseException(com.poco.core.global.error.model.ErrorCode.NOT_FOUND));
    }
}
