import { useState, useEffect } from "react";
import MonthlySummaryHeader from "./components/MonthlySummaryHeader";
import SavingTipCard from "./components/SavingTipCard";
import LastMonthCategoryDonut from "./components/LastMonthCategoryDonut";
import TopCategoryList from "./components/TopCategoryList";
import CategoryTrendHistogram from "./components/CategoryTrendHistogram";
import type { TrendData } from "./components/CategoryTrendHistogram";

export default function ReportPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  // Mocked state for MVP presentation since old multi-layered fetches were stripped
  const [month, setMonth] = useState(3);
  const [totalSpent, setTotalSpent] = useState(0);
  const [insightText, setInsightText] = useState("");
  const [categories, setCategories] = useState<any[]>([]);
  const [trendData, setTrendData] = useState<TrendData[]>([]);

  useEffect(() => {
    // Simulating API fetch for the single monthly view
    setTimeout(() => {
      setMonth(3);
      setTotalSpent(2450000);
      setInsightText("점심 외식 비중이 늘고 있어요. 일주일에 두 번은 도시락을 권장합니다!");
      
      const mockCategories = [
        { id: "food", name: "식비", amount: 950000, percentage: 38, color: "bg-primary" },
        { id: "living", name: "생활비", amount: 650000, percentage: 26, color: "bg-cyan-500" },
        { id: "fun", name: "여가", amount: 450000, percentage: 18, color: "bg-yellow-500" },
        { id: "etc", name: "기타", amount: 400000, percentage: 18, color: "bg-muted-foreground" },
      ];
      setCategories(mockCategories);
      
      // Auto-select the top category for the histogram
      setSelectedCategoryId(mockCategories[0].id);
      setIsLoading(false);
    }, 600);
  }, []);

  useEffect(() => {
    if (selectedCategoryId) {
      // Simulate fetching trend data for the selected category
      const targetCat = categories.find(c => c.id === selectedCategoryId);
      if (targetCat) {
        setTrendData([
          { monthLabel: "1월", amount: targetCat.amount * 0.7 },
          { monthLabel: "2월", amount: targetCat.amount * 0.8 },
          { monthLabel: "3월", amount: targetCat.amount }
        ]);
      }
    }
  }, [selectedCategoryId, categories]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="font-semibold animate-pulse text-lg text-primary">데이터를 분석 중입니다...</p>
      </div>
    );
  }

  const selectedCategoryName = categories.find(c => c.id === selectedCategoryId)?.name || "";

  return (
    <div className="flex min-h-screen flex-col bg-background max-w-screen-sm mx-auto overflow-y-auto pb-20">
      <MonthlySummaryHeader month={month} totalSpent={totalSpent} />
      
      <SavingTipCard insightText={insightText} />
      
      <LastMonthCategoryDonut categories={categories} />
      
      <TopCategoryList 
        categories={categories} 
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
      />
      
      {selectedCategoryId && (
        <CategoryTrendHistogram 
          categoryName={selectedCategoryName} 
          trendData={trendData} 
        />
      )}
    </div>
  );
}
