import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { useBudgetStore } from "@/store/useBudgetStore";
import { fetchRecommendedCategories } from "@/services/budgetService";
import type { BudgetCategory } from "@/components/poco/budget/BudgetRecommendationCard";

import SalaryInputForm from "@/components/poco/budget/SalaryInputForm";
import BudgetRecommendationCard from "@/components/poco/budget/BudgetRecommendationCard";
import CategoryRatioEditor from "@/components/poco/budget/CategoryRatioEditor";
import BudgetEditForm from "@/components/poco/budget/BudgetEditForm";
import BudgetComparisonChart from "@/components/poco/budget/BudgetComparisonChart";

type BudgetStep =
  | "budget-input"
  | "budget-recommendation"
  | "category-ratio"
  | "budget-edit"
  | "peer-comparison";

export default function BudgetSetupPage() {
  const navigate = useNavigate();
  const setGlobalSalary = useBudgetStore((state) => state.setSalary);
  const globalSalary = useBudgetStore((state) => state.salary);
  const globalExpectedExpense = useBudgetStore((state) => state.expectedExpense);
  
  const [step, setStep] = useState<BudgetStep>("budget-input");
  const [categories, setCategories] = useState<BudgetCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRecommendedCategories().then((data) => {
      setCategories(data);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center text-primary">예산 정보를 불러오는 중...</div>;
  }

  const handleNext = (nextStep: BudgetStep | "FINISH") => {
    if (nextStep === "FINISH") {
      navigate(PATHS.HOME);
    } else {
      setStep(nextStep);
    }
  };

  const renderStep = () => {
    switch (step) {
      case "budget-input":
         // 연봉(salary) 등 소소한 UI 입력 상태는 이 폼 내부(Child)에서 알아서 관리하고, 전역 Store 초기값 연동
        return (
          <SalaryInputForm 
            initialSalary={globalSalary}
            initialExpectedExpense={globalExpectedExpense}
            onNext={({ salary }) => {
              setGlobalSalary(Number(salary.replace(/,/g, '')));
              setStep("budget-recommendation");
            }} 
          />
        );
      case "budget-recommendation":
        return (
          <BudgetRecommendationCard 
            categories={categories} 
            onNext={() => handleNext("category-ratio")} 
          />
        );
      case "category-ratio":
        return (
          <CategoryRatioEditor 
            categories={categories} 
            onNext={() => handleNext("budget-edit")} 
          />
        );
      case "budget-edit":
        return (
          <BudgetEditForm 
            categories={categories} 
            totalBudget={2100000}
            onNext={() => handleNext("peer-comparison")} 
          />
        );
      case "peer-comparison":
        return <BudgetComparisonChart onComplete={() => handleNext("FINISH")} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background px-6 pb-6 max-w-screen-sm mx-auto">
      {renderStep()}
    </div>
  );
}
