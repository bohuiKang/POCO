import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "@/services/authService";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { PATHS } from "@/router/paths";
import PinPad from "@/components/common/PinPad";

/** PIN 실패 허용 횟수. 초과 시 재인증(IDENTITY_VERIFICATION)으로 fallback */
const MAX_FAIL_COUNT = 5;

export const PinLoginStep = () => {
  const { pendingOnboardingStatus, setStep } = useOnboardingStore();
  const { userId, setToken, clearAuth } = useAuthStore();
  const navigate = useNavigate();
  const [failCount, setFailCount] = useState(0);
  const [padKey, setPadKey] = useState(0); // 증가 시 PinPad 리마운트 → 입력값 초기화

  /** PIN 확인 완료 후 onboardingStatus에 따라 라우팅 */
  const routeAfterPin = (status: string | null) => {
    switch (status) {
      case "COMPLETED":
        navigate(PATHS.HOME, { replace: true });
        break;
      case "SALARY_SET":
      case "BUDGET_PROPOSED":
        setStep("BUDGET_ANALYSIS");
        break;
      case "MY_DATA_CONNECTED":
        setStep("ACCOUNT_SELECTION");
        break;
      case "CERTIFICATE_ISSUED":
        setStep("MYDATA_CONNECTION");
        break;
      default:
        setStep("ACCOUNT_VERIFICATION");
    }
  };

  const handlePinComplete = async (pin: string) => {
    if (!userId) {
      clearAuth();
      setStep("IDENTITY_VERIFICATION");
      return;
    }

    try {
      const res = await authService.verifyPin(userId, { pin });
      if (res.accessToken) {
        setToken(res.accessToken);
      }
      routeAfterPin(pendingOnboardingStatus);
    } catch {
      const next = failCount + 1;
      setFailCount(next);
      setPadKey((k) => k + 1); // PinPad 리마운트 → 입력 초기화

      if (next >= MAX_FAIL_COUNT) {
        alert(`PIN 오류가 ${MAX_FAIL_COUNT}회 발생했습니다.\n처음부터 다시 인증해주세요.`);
        clearAuth();
        setStep("IDENTITY_VERIFICATION");
      } else {
        alert(`PIN이 올바르지 않습니다. (${next}/${MAX_FAIL_COUNT})`);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col h-[100dvh] bg-background relative">
      <PinPad key={padKey} mode="verify" onComplete={handlePinComplete} />
    </div>
  );
};

