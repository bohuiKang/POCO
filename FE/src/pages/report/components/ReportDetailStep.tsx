import { CreditCard } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import ReportDetailSummary from "@/components/poco/report/ReportDetailSummary";
import ReportDetailCategoryBars from "@/components/poco/report/ReportDetailCategoryBars";
import ReportDetailInsights from "@/components/poco/report/ReportDetailInsights";
import type { ReportCategoryExpenseDetail, ReportInsight } from "@/services/reportService";

interface ReportDetailStepProps {
  totalPercentage: number;
  categories: ReportCategoryExpenseDetail[];
  insights: ReportInsight[];
  onNavigateRecommend: () => void;
  onNavigateNextBudget: () => void;
}

export default function ReportDetailStep({
  totalPercentage,
  categories,
  insights,
  onNavigateRecommend,
  onNavigateNextBudget,
}: ReportDetailStepProps) {
  return (
    <div className="flex-1 flex flex-col h-full px-6 pt-10 pb-6">
      <div className="flex-1 mb-6">
        <h1 className="text-xl font-bold text-foreground mb-2">상세 분석</h1>
        <p className="text-muted-foreground mb-6">이번 주 소비 패턴을 분석했어요</p>

        <ReportDetailSummary totalPercentage={totalPercentage} />
        
        <ReportDetailCategoryBars categories={categories} />
        
        <ReportDetailInsights insights={insights} />

        {/* Card Recommendation Card */}
        <button
          onClick={onNavigateRecommend}
          className="w-full flex items-center gap-4 p-5 bg-primary/10 rounded-2xl mb-6 transition-transform active:scale-[0.98]"
        >
          <CreditCard className="w-8 h-8 text-primary shrink-0" />
          <div className="text-left flex-1">
            <p className="font-semibold text-primary-foreground text-sm mb-0.5">맞춤 카드 추천</p>
            <p className="text-xs text-primary/80">소비 패턴에 맞는 카드를 찾아보세요</p>
          </div>
        </button>
      </div>

      <BottomCTA onClick={onNavigateNextBudget}>
        다음 달 예산 추천받기
      </BottomCTA>
    </div>
  );
}
