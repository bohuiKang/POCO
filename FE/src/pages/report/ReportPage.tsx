import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";

// Components
import ReportSummaryStep from "./components/ReportSummaryStep";
import ReportDetailStep from "./components/ReportDetailStep";
import NextBudgetSuggestionStep from "./components/NextBudgetSuggestionStep";
import BudgetAdjustmentReasonStep from "./components/BudgetAdjustmentReasonStep";
import AdjustedBudgetStep from "./components/AdjustedBudgetStep";

// Services & Types
import { 
  fetchReportSummary, 
  fetchReportDetail, 
  fetchNextBudgetSuggestions, 
  fetchBudgetAdjustmentReasons, 
  fetchAdjustedBudget,
  type CategoryExpense,
  type ReportCategoryExpenseDetail,
  type ReportInsight,
  type BudgetSuggestion,
  type BudgetAdjustmentReason,
  type AdjustedBudget
} from "@/services/reportService";

export type ReportStep =
  | "summary"
  | "detail"
  | "next-budget-suggestion"
  | "budget-adjustment-reason"
  | "adjusted-budget";

export default function ReportPage() {
  const navigate = useNavigate();

  // 흐름 제어 State
  const [step, setStep] = useState<ReportStep>("summary");
  const [isLoading, setIsLoading] = useState(true);

  // --- Step 1 Data ---
  const [period, setPeriod] = useState<"weekly" | "monthly">("weekly");
  const [summaryCategories, setSummaryCategories] = useState<CategoryExpense[]>([]);
  const [summaryTotal, setSummaryTotal] = useState(0);

  // --- Step 2 Data ---
  const [detailTotalPercentage, setDetailTotalPercentage] = useState(0);
  const [detailCategories, setDetailCategories] = useState<ReportCategoryExpenseDetail[]>([]);
  const [insights, setInsights] = useState<ReportInsight[]>([]);

  // --- Step 3 Data ---
  const [suggestions, setSuggestions] = useState<BudgetSuggestion[]>([]);

  // --- Step 4 Data ---
  const [reasons, setReasons] = useState<BudgetAdjustmentReason[]>([]);

  // --- Step 5 Data ---
  const [adjustedBudgets, setAdjustedBudgets] = useState<AdjustedBudget[]>([]);

  // --- Data Fetching Effect (Step 구분에 따라 필요한 Data만 Fetch) ---
  useEffect(() => {
    setIsLoading(true);

    if (step === "summary") {
      fetchReportSummary(period).then(({ categories, totalAmount }) => {
        setSummaryCategories(categories);
        setSummaryTotal(totalAmount);
        setIsLoading(false);
      });
    } else if (step === "detail" && detailCategories.length === 0) {
      // 이미 fetch 했었다면 스킵해도 되나, 예시로 step 진입 시 fetch
      fetchReportDetail().then(({ totalPercentage, categories, insights }) => {
        setDetailTotalPercentage(totalPercentage);
        setDetailCategories(categories);
        setInsights(insights);
        setIsLoading(false);
      });
    } else if (step === "next-budget-suggestion" && suggestions.length === 0) {
      fetchNextBudgetSuggestions().then(data => {
        setSuggestions(data);
        setIsLoading(false);
      });
    } else if (step === "budget-adjustment-reason" && reasons.length === 0) {
      fetchBudgetAdjustmentReasons().then(data => {
        setReasons(data);
        setIsLoading(false);
      });
    } else if (step === "adjusted-budget" && adjustedBudgets.length === 0) {
      fetchAdjustedBudget().then(data => {
        setAdjustedBudgets(data);
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, [step, period, detailCategories.length, suggestions.length, reasons.length, adjustedBudgets.length]);

  const handleNext = (nextStep: ReportStep | "FINISH") => {
    if (nextStep === "FINISH") {
      navigate(PATHS.HOME);
    } else {
      setStep(nextStep);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-primary bg-background">
        <p className="font-semibold animate-pulse text-lg">데이터를 분석 중입니다...</p>
      </div>
    );
  }

  const renderStep = () => {
    switch (step) {
      case "summary":
        return (
          <ReportSummaryStep 
            period={period}
            onPeriodChange={setPeriod}
            categories={summaryCategories}
            totalAmount={summaryTotal}
            onNavigateDetail={() => handleNext("detail")}
          />
        );
      case "detail":
        return (
          <ReportDetailStep
            totalPercentage={detailTotalPercentage}
            categories={detailCategories}
            insights={insights}
            onNavigateRecommend={() => navigate(PATHS.CARD_RECOMMENDATION)} // 카드 추천 흐름 분기
            onNavigateNextBudget={() => handleNext("next-budget-suggestion")}
          />
        );
      case "next-budget-suggestion":
        return (
          <NextBudgetSuggestionStep
            suggestions={suggestions}
            onNavigateReason={() => handleNext("budget-adjustment-reason")}
          />
        );
      case "budget-adjustment-reason":
        return (
          <BudgetAdjustmentReasonStep
            reasons={reasons}
            onNavigateAdjusted={() => handleNext("adjusted-budget")}
          />
        );
      case "adjusted-budget":
        return (
          <AdjustedBudgetStep
            budgets={adjustedBudgets}
            onNavigateHome={() => handleNext("FINISH")}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background max-w-screen-sm mx-auto overflow-y-auto">
      {renderStep()}
    </div>
  );
}
