import { useEffect } from "react";
import MonthlySummaryHeader from "./components/MonthlySummaryHeader";
import SavingTipCard from "./components/SavingTipCard";
import LastMonthCategoryDonut from "./components/LastMonthCategoryDonut";
import TopCategoryList from "./components/TopCategoryList";
import CategoryTrendHistogram from "./components/CategoryTrendHistogram";
import { useReportStore } from "@/store/useReportStore";
import { CreditCard, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import Lottie from "lottie-react";
import loadingAnim from "@/assets/animations/loading.json";

export default function ReportPage() {
  const {
    currentReport,
    selectedCategoryTrend,
    selectedCategoryId,
    isLoading,
    fetchReport,
    selectCategory,
  } = useReportStore();
  const navigate = useNavigate();

  const currentMonth = new Date().getMonth() + 1;

  useEffect(() => {
    fetchReport(currentMonth);
  }, [fetchReport, currentMonth]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[100dvh] bg-background px-8 text-center">
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-3 duration-1000 mb-12">
          <h2 className="text-[26px] font-black text-foreground leading-tight tracking-tight">
            소비 리포트를<br />분석하고 있어요
          </h2>
          <div className="flex flex-col items-center gap-2">
            <p className="text-[15px] font-bold text-muted-foreground">
              지난 달 소비 패턴을 분석해<br />가장 똑똑한 인사이트를 준비 중...
            </p>
          </div>
        </div>

        <div className="w-56 h-56 flex items-center justify-center">
          <Lottie 
            animationData={loadingAnim} 
            loop={true} 
            className="w-full h-full"
          />
        </div>
      </div>
    );
  }

  if (!currentReport) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center bg-background">
        <p className="text-base font-bold text-foreground mb-2">소비 리포트가 없습니다</p>
        <p className="text-sm text-muted-foreground mb-4">거래 내역이 쌓이면 자동으로 분석해 드려요</p>
        <button
          onClick={() => fetchReport(currentMonth)}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold"
        >
          다시 시도
        </button>
      </div>
    );
  }

  const selectedCategoryName = currentReport.categorySpending.find(
    (c) => c.categoryId === selectedCategoryId
  )?.categoryName || "";

  return (
    <div className="flex flex-col bg-background max-w-screen-sm mx-auto pb-20">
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

      <div className="mx-6 mb-12">
        <button
          onClick={() => navigate(PATHS.CARD_RECOMMENDATION)}
          className="w-full relative overflow-hidden bg-primary p-6 rounded-3xl flex items-center justify-between group active:scale-[0.98] transition-transform shadow-xl shadow-primary/20"
        >
          <div className="flex flex-col items-start gap-1 z-10">
            <div className="flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-white/80 fill-white/80" />
              <span className="text-[15px] font-black text-white/80 uppercase tracking-widest">카드 추천</span>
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
