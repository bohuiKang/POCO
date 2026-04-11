import { useState } from "react";
import { onboardingService } from "@/services/onboardingService";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { ONBOARDING_MESSAGES as MSG } from "@/constants/messages/onboarding";
import PinPad from "@/components/common/PinPad";
import Lottie from "lottie-react";
import loadingAnimation from "@/assets/animations/loading.json";

export const PinSetupStep = () => {
  const { bankAccountVerificationId, setStep } = useOnboardingStore();
  const { userId, setToken } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleSetupPin = async (pin: string) => {
    if (!bankAccountVerificationId || !userId) {
      alert(MSG.ALERT.REQUIRE_INFO);
      return;
    }

    try {
      setLoading(true);
      const res = await onboardingService.issueCertificate(userId, {
        bankAccountVerificationId,
        pin,
        pinConfirm: pin,
      });

      if (res.accessToken) {
        setToken(res.accessToken);
      }

      setStep("MYDATA_CONNECTION");
    } catch (e) {
      alert(MSG.ALERT.CERT_FAIL);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col h-[100dvh] items-center justify-center bg-slate-50 relative">
        <div className="w-full px-6">
          <Lottie
            animationData={loadingAnimation}
            loop
            className="w-full"
          />
        </div>
        <p className="text-slate-500 font-medium mt-2">
          인증서를 발급하는 중입니다...
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-[100dvh] bg-background relative">
      <PinPad mode="setup" onComplete={handleSetupPin} />
    </div>
  );
};
