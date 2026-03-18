import ReportPeriodTabs from "@/components/poco/report/ReportPeriodTabs";
import ReportSummaryCard from "@/components/poco/report/ReportSummaryCard";
import type { CategoryExpense } from "@/services/reportService";

interface ReportSummaryStepProps {
  period: "weekly" | "monthly";
  onPeriodChange: (period: "weekly" | "monthly") => void;
  categories: CategoryExpense[];
  totalAmount: number;
  onNavigateDetail: () => void;
}

export default function ReportSummaryStep({
  period,
  onPeriodChange,
  categories,
  totalAmount,
  onNavigateDetail,
}: ReportSummaryStepProps) {
  return (
    <div className="flex-1 px-6 pt-10 pb-24">
      <h1 className="text-xl font-bold text-foreground mb-6">소비 리포트</h1>

      {/* 상태 조작(period)은 상위 Page로 위임되었고, 이 Step은 순수하게 UI만 렌더링합니다. */}
      <ReportPeriodTabs period={period} onPeriodChange={onPeriodChange} />

      <ReportSummaryCard period={period} categories={categories} totalAmount={totalAmount} />

      {/* Bar Chart Card (간이 막대) */}
      <button
        onClick={onNavigateDetail}
        className="w-full bg-card border border-border rounded-3xl p-6 text-left transition-transform active:scale-[0.98]"
      >
        <p className="text-sm text-muted-foreground mb-2">지난주 대비</p>
        <p className="text-lg font-bold text-destructive mb-4">+12% 증가</p>
        <div className="flex gap-2 h-20 items-end">
          {[65, 80, 45, 90, 70, 85, 100].map((h, i) => (
            <div
              key={i}
              className={`flex-1 rounded-t-md ${i === 6 ? "bg-primary" : "bg-primary/20"}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>월</span>
          <span>화</span>
          <span>수</span>
          <span>목</span>
          <span>금</span>
          <span>토</span>
          <span className="text-primary font-medium">일</span>
        </div>
      </button>
    </div>
  );
}
