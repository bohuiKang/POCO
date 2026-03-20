import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useAccountStore } from "@/store/useAccountStore";
import { useAuthStore } from "@/store/useAuthStore";

// Onboarding Step Components
import WelcomeStep from "./components/WelcomeStep";
import ProfileStep from "./components/ProfileStep";
import PinPad from "@/components/poco/auth/PinPad";
import OneWonAuthStep from "./components/OneWonAuthStep";
import LoadingStep from "./components/LoadingStep";
import CompleteStep from "./components/CompleteStep";

// Budget Step Components
import SalaryInputForm from "@/components/poco/budget/SalaryInputForm";
import BudgetRecommendationCard from "@/components/poco/budget/BudgetRecommendationCard";
import BudgetInlineEditor from "@/components/poco/budget/BudgetInlineEditor";
import BudgetComparisonChart from "@/components/poco/budget/BudgetComparisonChart";

export type OnboardingStep =
  | "welcome"
  | "profile-input"
  | "signup-complete"
  | "one-won-auth"
  | "pin-setup"
  | "loading"
  | "budget-input"
  | "budget-recommendation"
  | "budget-edit"
  | "peer-comparison";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const setGlobalProfile = useOnboardingStore((state) => state.setProfile);

  const setGlobalSalary = useBudgetStore((state) => state.setSalary);
  const globalSalary = useBudgetStore((state) => state.salary);

  const { budgets, fetchBudgets, isBudgetLoading } = useAccountStore();
  const setToken = useAuthStore((state) => state.setToken);
  
  const [step, setStep] = useState<OnboardingStep>("welcome");

  useEffect(() => {
    if (step === "budget-recommendation") {
      fetchBudgets();
    }
  }, [step, fetchBudgets]);

  const handleNext = (nextStep: OnboardingStep | "FINISH") => {
    if (nextStep === "FINISH") {
      setToken("mock-jwt-token");
      navigate(PATHS.HOME, { replace: true });
    } else {
      setStep(nextStep);
    }
  };

  const renderStep = () => {
    switch (step) {
      case "welcome":
        return <WelcomeStep onNext={() => handleNext("profile-input")} />;
      case "profile-input":
        return (
          <ProfileStep 
            onNext={(profile) => {
              setGlobalProfile(profile);
              handleNext("signup-complete");
            }} 
          />
        );
      case "signup-complete":
        return <CompleteStep onNext={() => handleNext("one-won-auth")} />;
      case "one-won-auth":
        return <OneWonAuthStep onNext={() => handleNext("pin-setup")} />;
      case "pin-setup":
        return <PinPad onComplete={() => handleNext("loading")} />;
      case "loading":
        return <LoadingStep onNext={() => handleNext("budget-input")} />;
      case "budget-input":
        return (
          <SalaryInputForm 
            title="기초 정보를 확인해주세요"
            subtitle="연동된 계좌를 분석해 자동으로 채워넣었어요!"
            initialSalary={globalSalary}
            onNext={({ salary }) => {
              setGlobalSalary(Number(salary.replace(/,/g, '')));
              handleNext("budget-recommendation");
            }} 
          />
        );
      case "budget-recommendation":
        if (isBudgetLoading || budgets.length === 0) {
          return <div className="flex min-h-[50vh] items-center justify-center text-primary">예산 정보를 불러오는 중...</div>;
        }
        return (
          <BudgetRecommendationCard 
            categories={budgets} 
            onNext={() => handleNext("budget-edit")} 
          />
        );
      case "budget-edit":
        if (isBudgetLoading || budgets.length === 0) {
          return <div className="flex min-h-[50vh] items-center justify-center text-primary">예산 정보를 불러오는 중...</div>;
        }
        return (
          <BudgetInlineEditor
            initialBudgets={budgets}
            totalAmountText="분석된 총 한 달 예산"
          />
        );
      case "peer-comparison":
        return <BudgetComparisonChart onComplete={() => handleNext("FINISH")} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background max-w-screen-sm mx-auto overflow-hidden">
      {renderStep()}
    </div>
  );
}
