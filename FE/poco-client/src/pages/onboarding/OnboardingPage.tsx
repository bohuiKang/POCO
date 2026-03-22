import { useEffect, useState } from "react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { onboardingService } from "@/services/onboardingService";

import { IdentityVerificationStep } from "@/components/poco/onboarding/IdentityVerificationStep";
import { SignupStep } from "@/components/poco/onboarding/SignupStep";
import { AccountVerificationStep } from "@/components/poco/onboarding/AccountVerificationStep";
import { PinSetupStep } from "@/components/poco/onboarding/PinSetupStep";
import { MyDataConnectionStep } from "@/components/poco/onboarding/MyDataConnectionStep";
import { InitialBudgetStep } from "@/components/poco/onboarding/InitialBudgetStep";

export const OnboardingPage = () => {
  const { currentStep, setStep } = useOnboardingStore();
  const { userId, isAuthenticated } = useAuthStore();
  const [isResuming, setIsResuming] = useState(true);

  // 진행 중 이탈한 사용자(로그인 상태)를 위해 서버 상태 재확인 (Resume 로직)
  useEffect(() => {
    const checkStatus = async () => {
      if (isAuthenticated && userId) {
        try {
          const statusResult =
            await onboardingService.getOnboardingStatus(userId);

          if (statusResult.onboardingStatus === "COMPLETED") {
            setStep("COMPLETED");
          } else if (statusResult.onboardingStatus === "MYDATA_CONNECTED") {
            setStep("BUDGET_SETUP");
          } else if (statusResult.onboardingStatus === "CERTIFICATE_ISSUED") {
            setStep("MYDATA_CONNECTION");
          } else if (statusResult.onboardingStatus === "PENDING") {
            setStep("ACCOUNT_VERIFICATION");
          }
        } catch (e) {
          console.error("온보딩 상태 조회 실패", e);
        }
      } else {
        // 비회원이면 처음부터
        setStep("IDENTITY_VERIFICATION");
      }
      setIsResuming(false);
    };

    checkStatus();
  }, [isAuthenticated, userId, setStep]);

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
      case "BUDGET_SETUP":
        return <InitialBudgetStep />;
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
