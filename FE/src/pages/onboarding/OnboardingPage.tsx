import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { useOnboardingStore } from "@/store/useOnboardingStore";

// Step Components
import WelcomeStep from "./components/WelcomeStep";
import ProfileStep from "./components/ProfileStep";
import PinPad from "@/components/poco/auth/PinPad";
import TermsAgreementStep from "./components/TermsAgreementStep";
import AccountSelectionStep from "./components/AccountSelectionStep";
import AuthMethodStep from "./components/AuthMethodStep";
import AuthConfirmStep from "./components/AuthConfirmStep";
import LoadingStep from "./components/LoadingStep";
import AdditionalInfoStep from "./components/AdditionalInfoStep";
import AccountAuthStep from "./components/AccountAuthStep";
import CompleteStep from "./components/CompleteStep";

type OnboardingStep =
  | "welcome"
  | "profile-input"
  | "pin-setup"
  | "terms-agreement"
  | "account-selection"
  | "auth-method"
  | "auth-confirm"
  | "loading"
  | "additional-info"
  | "account-auth"
  | "complete";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const setGlobalProfile = useOnboardingStore((state) => state.setProfile);
  const globalProfile = useOnboardingStore((state) => state.profile);
  
  const [step, setStep] = useState<OnboardingStep>("welcome");

  // 페이지 전역 흐름 관리 핸들러
  const handleNext = (nextStep: OnboardingStep | "FINISH") => {
    if (nextStep === "FINISH") {
      navigate(PATHS.BUDGET_SETUP);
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
            initialProfile={globalProfile}
            onNext={(profile) => {
              // 프로필은 추후 마이페이지 등에서 쓸 수 있으므로 전역 스토어에 보관
              setGlobalProfile(profile);
              handleNext("pin-setup");
            }} 
          />
        );
      case "pin-setup":
        return <PinPad onComplete={() => handleNext("terms-agreement")} />;
      case "terms-agreement":
        return <TermsAgreementStep onNext={() => handleNext("account-selection")} />;
      case "account-selection":
        return <AccountSelectionStep onNext={() => handleNext("auth-method")} />;
      case "auth-method":
        return <AuthMethodStep onNext={() => handleNext("auth-confirm")} />;
      case "auth-confirm":
        return <AuthConfirmStep onNext={() => handleNext("loading")} />;
      case "loading":
        return <LoadingStep onNext={() => handleNext("additional-info")} />;
      case "additional-info":
        return <AdditionalInfoStep onNext={() => handleNext("account-auth")} />;
      case "account-auth":
        return <AccountAuthStep onNext={() => handleNext("complete")} />;
      case "complete":
        return <CompleteStep onComplete={() => handleNext("FINISH")} />;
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
