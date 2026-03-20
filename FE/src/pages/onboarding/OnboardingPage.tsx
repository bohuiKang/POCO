import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";

import WelcomeStep from "./components/WelcomeStep";
import ProfileStep from "./components/ProfileStep";
import CompleteStep from "./components/CompleteStep";
import OneWonAuthStep from "./components/OneWonAuthStep";
import PinPad from "@/components/poco/auth/PinPad";
import InstitutionSelectionStep from "./components/InstitutionSelectionStep";
import LinkingAuthStep from "./components/LinkingAuthStep";
import SyncingStep from "./components/SyncingStep";
import MainAccountSelectionStep from "./components/MainAccountSelectionStep";
import SalaryInfoStep from "./components/SalaryInfoStep";
import AIAnalysisStep from "./components/AIAnalysisStep";
import AIRecommendationStep from "./components/AIRecommendationStep";
import BudgetAdjustStep from "./components/BudgetAdjustStep";
import FinalCompleteStep from "./components/FinalCompleteStep";
import LoginStep from "./components/LoginStep";

export type OnboardingStep =
  | "welcome"           // 3-1
  | "profile-input"     // 3-2
  | "signup-complete"   // 3-3
  | "one-won-auth"      // 3-4
  | "pin-setup"         // 3-5
  | "institution-select" // 3-6
  | "linking-auth"      // 3-7
  | "syncing"           // 3-8
  | "main-account-select" // 3-9
  | "salary-input"      // 4-1
  | "ai-analysis"       // 4-2
  | "ai-recommendation" // 4-3
  | "budget-adjust"     // 4-4
  | "onboarding-complete" // 4-5
  | "login";            // 4-6

export default function OnboardingPage() {
  const navigate = useNavigate();
  const setToken = useAuthStore((state) => state.setToken);
  const onboardingStore = useOnboardingStore();
  
  const [step, setStep] = useState<OnboardingStep>("welcome");
  const [aiRecommendedBudgets, setAiRecommendedBudgets] = useState<any[]>([]);
  const currentBalance = 1250000; // Mock current balance of main account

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
              onboardingStore.setProfile(profile);
              handleNext("signup-complete");
            }} 
          />
        );
      
      case "signup-complete":
        return <CompleteStep onNext={() => handleNext("one-won-auth")} />;
      
      case "one-won-auth":
        return <OneWonAuthStep onNext={() => handleNext("pin-setup")} />;
      
      case "pin-setup":
        return <PinPad onComplete={() => handleNext("institution-select")} />;
      
      case "institution-select":
        return (
          <InstitutionSelectionStep 
            onNext={(institutions) => {
              onboardingStore.setSelectedInstitutions(institutions);
              handleNext("linking-auth");
            }} 
          />
        );
      
      case "linking-auth":
        return <LinkingAuthStep onNext={() => handleNext("syncing")} />;
      
      case "syncing":
        return <SyncingStep onNext={() => handleNext("main-account-select")} />;
      
      case "main-account-select":
        return (
          <MainAccountSelectionStep 
            onNext={(accountId) => {
              // Mock salary prediction based on selected account
              const mockPredictedSalary = accountId === "1" ? 3500000 : 2800000;
              onboardingStore.setSalaryInfo(mockPredictedSalary, "25");
              handleNext("salary-input");
            }} 
          />
        );
      
      case "salary-input":
        return (
          <SalaryInfoStep 
            predictedSalary={onboardingStore.salaryAmount || undefined}
            currentBalance={currentBalance}
            onNext={(amount, day) => {
              onboardingStore.setSalaryInfo(amount, day);
              handleNext("ai-analysis");
            }} 
          />
        );
      
      case "ai-analysis":
        return <AIAnalysisStep onNext={() => handleNext("ai-recommendation")} />;
      
      case "ai-recommendation":
        return (
          <AIRecommendationStep 
            totalSalary={currentBalance} // Use current balance for the initial setup cycle
            onNext={() => handleNext("onboarding-complete")} 
            onEdit={() => {
              // Mock recommendations to pass to the next step
              const mockRecs = [
                { category: "식비", amount: Math.round(currentBalance * 0.25), ratio: 25 },
                { category: "생활비", amount: Math.round(currentBalance * 0.35), ratio: 35 },
                { category: "쇼핑/패션", amount: Math.round(currentBalance * 0.15), ratio: 15 },
                { category: "비상금", amount: Math.round(currentBalance * 0.15), ratio: 15 },
                { category: "기타", amount: Math.round(currentBalance * 0.1), ratio: 10 },
              ];
              setAiRecommendedBudgets(mockRecs);
              handleNext("budget-adjust");
            }} 
          />
        );
      
      case "budget-adjust":
        return (
          <BudgetAdjustStep 
            totalSalary={currentBalance}
            initialRecommendations={aiRecommendedBudgets}
            onNext={(budgets) => {
              onboardingStore.setBudgets(budgets);
              handleNext("onboarding-complete");
            }} 
          />
        );
      
      case "onboarding-complete":
        return (
          <FinalCompleteStep 
            mainBank="하나은행" // Mock data or from selected account
            onNext={() => handleNext("login")} 
          />
        );
      
      case "login":
        return <LoginStep onComplete={() => handleNext("FINISH")} />;
      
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
