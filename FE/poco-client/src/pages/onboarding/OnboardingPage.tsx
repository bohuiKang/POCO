import { useEffect, useState } from "react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { onboardingService } from "@/services/onboardingService";

import { IdentityVerificationStep } from "@/components/poco/onboarding/IdentityVerificationStep";
import { SignupStep } from "@/components/poco/onboarding/SignupStep";
import { AccountVerificationStep } from "@/components/poco/onboarding/AccountVerificationStep";
import { PinSetupStep } from "@/components/poco/onboarding/PinSetupStep";
import { MyDataConnectionStep } from "@/components/poco/onboarding/MyDataConnectionStep";
import { MyDataSyncingStep } from "@/components/poco/onboarding/MyDataSyncingStep";
import { AccountSelectionStep } from "@/components/poco/onboarding/AccountSelectionStep";
import { SalarySetupStep } from "@/components/poco/onboarding/SalarySetupStep";
import { BudgetAnalysisStep } from "@/components/poco/onboarding/BudgetAnalysisStep";
import { BudgetReviewStep } from "@/components/poco/onboarding/BudgetReviewStep";
import { BudgetCompleteStep } from "@/components/poco/onboarding/BudgetCompleteStep";

export const OnboardingPage = () => {
  const { currentStep, setStep } = useOnboardingStore();
  const { userId, isAuthenticated } = useAuthStore();
  const [isResuming, setIsResuming] = useState(true);

  // 진행 중 이탈한 사용자(로그인 상태)를 위해 서버 상태 재확인 (Resume 로직)
  useEffect(() => {
    let isMounted = true;

    const checkStatus = async () => {
      // 1. 토큰이 없는 경우 (인증 정보가 아직 로드되지 않았을 가능성 포함)
      if (!isAuthenticated || !userId) {
        // 이미 로딩 프로세스가 끝났는데도 인증 정보가 없다면 본인확인으로
        if (!isResuming) {
          setStep("IDENTITY_VERIFICATION");
        }
        return;
      }

      try {
        const statusResult = await onboardingService.getOnboardingStatus(userId);
        if (!isMounted) return;

        // Resume 시 필요한 본인인증 ID 및 유저 정보 복구
        if (statusResult.identityVerificationId) {
          useOnboardingStore.getState().setIdentityVerificationId(statusResult.identityVerificationId);
        }
        if (statusResult.name && statusResult.phoneNumber) {
          useOnboardingStore.getState().setTempUser(statusResult.name, statusResult.phoneNumber);
        }

        // 상태별 스텝 점프
        if (statusResult.onboardingStatus === "COMPLETED") {
          setStep("COMPLETED");
        } else if (statusResult.onboardingStatus === "SALARY_SET" || statusResult.onboardingStatus === "BUDGET_PROPOSED") {
          setStep("BUDGET_ANALYSIS");
        } else if (statusResult.onboardingStatus === "MY_DATA_CONNECTED") {
          if (!statusResult.salaryAmount || !statusResult.salaryDay) {
            setStep("ACCOUNT_SELECTION");
          } else {
            setStep("SALARY_SETUP");
          }
        } else if (statusResult.onboardingStatus === "CERTIFICATE_ISSUED") {
          setStep("MYDATA_CONNECTION");
        } else if (statusResult.onboardingStatus === "PENDING") {
          setStep("ACCOUNT_VERIFICATION");
        } else {
          setStep("IDENTITY_VERIFICATION");
        }
      } catch (e) {
        console.error("온보딩 상태 조회 실패", e);
        if (isMounted) setStep("IDENTITY_VERIFICATION");
      } finally {
        if (isMounted) setIsResuming(false);
      }
    };

    checkStatus();

    // 토큰 로딩 지연을 대비한 세이프 가드
    const timer = setTimeout(() => {
      if (isMounted && isResuming && !isAuthenticated) {
        setIsResuming(false);
        setStep("IDENTITY_VERIFICATION");
      }
    }, 1000);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [isAuthenticated, userId, setStep, isResuming]);

  if (isResuming) {
    return (
      <div className="flex h-screen items-center justify-center">
        정보를 불러오는 중...
      </div>
    );
  }

  // 간단한 스텝 렌더링 매핑
  const renderStep = () => {
    switch (currentStep) {
      case "TERMS_CONSENT":
      case "IDENTITY_VERIFICATION":
        return <IdentityVerificationStep />;
      case "SIGNUP":
        return <SignupStep />;
      case "ACCOUNT_VERIFICATION":
        return <AccountVerificationStep />;
      case "PIN_SETUP":
        return <PinSetupStep />;
      case "MYDATA_CONNECTION":
        return <MyDataConnectionStep />;
      case "MYDATA_SYNCING":
        return <MyDataSyncingStep />;
      case "ACCOUNT_SELECTION":
        return <AccountSelectionStep />;
      case "SALARY_SETUP":
        return <SalarySetupStep />;
      case "BUDGET_ANALYSIS":
        return <BudgetAnalysisStep />;
      case "BUDGET_REVIEW":
        return <BudgetReviewStep />;
      case "BUDGET_COMPLETE":
        return <BudgetCompleteStep />;
      case "COMPLETED":
        return (
          <div className="p-8 text-center text-xl">
            오류: 이미 온보딩이 완료되었습니다.
          </div>
        );
      default:
        return <IdentityVerificationStep />;
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background sm:bg-slate-50">
      <main className="flex-1 flex flex-col max-w-md mx-auto w-full bg-background sm:shadow-lg sm:border-x border-slate-200 relative overflow-x-hidden">
        {renderStep()}
      </main>
    </div>
  );
};
