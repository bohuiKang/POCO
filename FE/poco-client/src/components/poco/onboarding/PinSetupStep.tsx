import { useState } from "react";
import { onboardingService } from "@/services/onboardingService";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { ONBOARDING_MESSAGES as MSG } from "@/constants/messages/onboarding";
import PinPad from "@/components/common/PinPad";
import { Loader2 } from "lucide-react";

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

      // alert는 공용 컴포넌트의 멋진 UI를 해칠 수 있으므로 생략, 알아서 다음 스텝으로 넘어갑니다.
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
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="text-slate-500 font-medium">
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
