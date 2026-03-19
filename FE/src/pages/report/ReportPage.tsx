import { useEffect } from "react";
import MonthlySummaryHeader from "./components/MonthlySummaryHeader";
import SavingTipCard from "./components/SavingTipCard";
import LastMonthCategoryDonut from "./components/LastMonthCategoryDonut";
import TopCategoryList from "./components/TopCategoryList";
import CategoryTrendHistogram from "./components/CategoryTrendHistogram";
import { useReportStore } from "@/store/useReportStore";

import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { CreditCard, Sparkles } from "lucide-react";

export default function ReportPage() {
  const navigate = useNavigate();
  const { 
    currentReport, 
    selectedCategoryTrend, 
    selectedCategoryId, 
    isLoading, 
    fetchReport, 
    selectCategory 
  } = useReportStore();

  useEffect(() => {
    fetchReport(3); // Fetch for March
  }, [fetchReport]);

  if (isLoading || !currentReport) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="font-semibold animate-pulse text-lg text-primary">데이터를 분석 중입니다...</p>
      </div>
    );
  }

  const selectedCategoryName = currentReport.categorySpending.find(
    c => c.categoryId === selectedCategoryId
  )?.categoryName || "";

  return (
    <div className="flex flex-col bg-background max-w-screen-sm mx-auto">
      <MonthlySummaryHeader 
        month={currentReport.month} 
        totalSpent={currentReport.totalSpent} 
      />
      
      <SavingTipCard insightText={currentReport.insightText} />
      
      <LastMonthCategoryDonut categories={currentReport.categorySpending} />
      
      <TopCategoryList 
        categories={currentReport.categorySpending} 
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={selectCategory}
      />
      
      {selectedCategoryId && (
        <CategoryTrendHistogram 
          categoryName={selectedCategoryName} 
          trendData={selectedCategoryTrend} 
        />
      )}

      {/* 카드 추천 섹션 추가 */}
      <div className="mx-6 mb-12">
        <button
          onClick={() => navigate(PATHS.CARD_RECOMMENDATION)}
          className="w-full relative overflow-hidden bg-primary p-6 rounded-3xl flex items-center justify-between group active:scale-[0.98] transition-transform shadow-xl shadow-primary/20"
        >
          <div className="flex flex-col items-start gap-1 z-10">
            <div className="flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-white/80 fill-white/80" />
              <span className="text-[10px] font-black text-white/80 uppercase tracking-widest">Smart Suggestion</span>
            </div>
            <h3 className="text-lg font-black text-white text-left leading-tight">
              내 소비 성향에 딱 맞는<br />카드를 찾아 드릴까요?
            </h3>
          </div>
          
          <div className="relative flex items-center justify-center w-12 h-12 bg-white/20 rounded-2xl z-10">
            <CreditCard className="w-6 h-6 text-white" />
            <div className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
            </div>
          </div>

          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 -mr-10 -mt-10 rounded-full blur-2xl group-hover:scale-110 transition-transform" />
        </button>
      </div>
    </div>
  );
}
