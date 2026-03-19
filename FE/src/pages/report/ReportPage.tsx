import { useEffect } from "react";
import MonthlySummaryHeader from "./components/MonthlySummaryHeader";
import SavingTipCard from "./components/SavingTipCard";
import LastMonthCategoryDonut from "./components/LastMonthCategoryDonut";
import TopCategoryList from "./components/TopCategoryList";
import CategoryTrendHistogram from "./components/CategoryTrendHistogram";
import { useReportStore } from "@/store/useReportStore";

export default function ReportPage() {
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
    <div className="flex min-h-screen flex-col bg-background max-w-screen-sm mx-auto overflow-y-auto pb-20">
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
    </div>
  );
}
