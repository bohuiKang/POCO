import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { onboardingService } from "@/services/onboardingService";
import { PATHS } from "@/router/paths";

import { IdentityVerificationStep } from "@/components/poco/onboarding/IdentityVerificationStep";
import { SignupStep } from "@/components/poco/onboarding/SignupStep";
import { AccountVerificationStep } from "@/components/poco/onboarding/AccountVerificationStep";
import { PinSetupStep } from "@/components/poco/onboarding/PinSetupStep";
import { PinLoginStep } from "@/components/poco/onboarding/PinLoginStep";
import { MyDataConnectionStep } from "@/components/poco/onboarding/MyDataConnectionStep";
import { MyDataSyncingStep } from "@/components/poco/onboarding/MyDataSyncingStep";
import { AccountSelectionStep } from "@/components/poco/onboarding/AccountSelectionStep";
import { SalarySetupStep } from "@/components/poco/onboarding/SalarySetupStep";
import { BudgetAnalysisStep } from "@/components/poco/onboarding/BudgetAnalysisStep";
import { BudgetReviewStep } from "@/components/poco/onboarding/BudgetReviewStep";
import { BudgetCompleteStep } from "@/components/poco/onboarding/BudgetCompleteStep";
import { WelcomeStep } from "@/components/poco/onboarding/WelcomeStep";

export const OnboardingPage = () => {
  const { currentStep, setStep, setPendingOnboardingStatus } = useOnboardingStore();
  const { userId, isAuthenticated, pinVerified } = useAuthStore();
  const [isResuming, setIsResuming] = useState(true);

  // 진행 중 이탈한 사용자를 위한 Resume 로직
  useEffect(() => {
    let isMounted = true;

    const checkStatus = async () => {
      // 미인증 사용자 → 본인인증 첫 화면
      if (!isAuthenticated || !userId) {
        setIsResuming(false);
        setStep("WELCOME");
        return;
      }

      try {
        const statusResult = await onboardingService.getOnboardingStatus(userId);
        if (!isMounted) return;

        // 복구 가능한 임시 데이터 복원
        if (statusResult.identityVerificationId) {
          useOnboardingStore.getState().setIdentityVerificationId(statusResult.identityVerificationId);
        }
        if (statusResult.name && statusResult.phoneNumber) {
          useOnboardingStore.getState().setTempUser(statusResult.name, statusResult.phoneNumber);
        }

        const status = statusResult.onboardingStatus;

        /**
         * pinVerified 여부에 따라 라우팅 결정:
         * - pinVerified: false + status >= CERTIFICATE_ISSUED → PIN_LOGIN (기존 유저, PIN 미인증)
         * - pinVerified: true  → 온보딩 상태에 맞는 스텝으로 이동
         * - status === PENDING → 신입 유저, PIN 미발급 → ACCOUNT_VERIFICATION으로 재개
         */
        if (status === "PENDING") {
          // 신입 유저, 아직 PIN 없음 → 계좌인증 단계로 재개
          setStep("ACCOUNT_VERIFICATION");
        } else if (!pinVerified) {
          // PIN 있지만 이번 세션에서 아직 미인증 → PIN 입력 필요
          setPendingOnboardingStatus(status);
          setStep("PIN_LOGIN");
        } else if (status === "COMPLETED") {
          // 온보딩 완료 + PIN 인증됨 → 홈으로
          setStep("COMPLETED");
        } else if (status === "SALARY_SET" || status === "BUDGET_PROPOSED") {
          setStep("BUDGET_ANALYSIS");
        } else if (status === "MY_DATA_CONNECTED") {
          if (!statusResult.salaryAmount || !statusResult.salaryDay) {
            setStep("ACCOUNT_SELECTION");
          } else {
            setStep("SALARY_SETUP");
          }
        } else if (status === "CERTIFICATE_ISSUED") {
          setStep("MYDATA_CONNECTION");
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

    // 토큰 로딩 지연을 대비한 세이프 가드 (1초 이내 상태가 없으면 본인인증으로)
    const timer = setTimeout(() => {
      if (isMounted && isResuming) {
        setIsResuming(false);
        if (!isAuthenticated) setStep("IDENTITY_VERIFICATION");
      }
    }, 1000);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, userId, pinVerified]);

  if (isResuming) {
    return (
      <div className="flex h-screen items-center justify-center">
        정보를 불러오는 중...
      </div>
    );
  }

  const renderStep = () => {
    switch (currentStep) {
      case "WELCOME":
        return <WelcomeStep onNext={() => setStep("IDENTITY_VERIFICATION")} />;
      case "TERMS_CONSENT":
      case "IDENTITY_VERIFICATION":
        return <IdentityVerificationStep />;
      case "SIGNUP":
        return <SignupStep />;
      case "ACCOUNT_VERIFICATION":
        return <AccountVerificationStep />;
      case "PIN_SETUP":
        return <PinSetupStep />;
      case "PIN_LOGIN":
        return <PinLoginStep />;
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
        // 온보딩 완료 → 홈으로 리다이렉트
        return <Navigate to={PATHS.HOME} replace />;
      default:
        return <IdentityVerificationStep />;
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background sm:bg-slate-50">
      <main className="flex-1 flex flex-col max-w-[430px] mx-auto w-full bg-background sm:shadow-lg sm:border-x border-slate-200 relative overflow-x-hidden">
        {renderStep()}
      </main>
    </div>
  );
};
