import { useState } from "react";
import { onboardingService } from "@/services/onboardingService";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { ONBOARDING_MESSAGES as MSG } from "@/constants/messages/onboarding";
import BottomCTA from "@/components/common/BottomCTA";
import { CreditCard, Calendar } from "lucide-react";

export const SalarySetupStep = () => {
  const { setStep, setSalaryAmount } = useOnboardingStore();
  const { userId } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [salaryAmount, setSalaryRaw] = useState<string>("");
  const [salaryDay, setSalaryDay] = useState<string>("");

  const handleUpdateSalary = async () => {
    if (!userId) return;

    const amount = parseInt(salaryAmount.replace(/[^0-9]/g, ""));
    const day = parseInt(salaryDay);

    if (isNaN(amount) || amount <= 0) {
      alert(MSG.ALERT.INVALID_AMT);
      return;
    }

    if (isNaN(day) || day < 1 || day > 31) {
      alert(MSG.ALERT.INVALID_DAY);
      return;
    }

    try {
      setLoading(true);
      await onboardingService.updateUserSalary(userId, {
        salaryAmount: amount,
        salaryDay: day,
      });
      setSalaryAmount(amount); // store에 저장 (B9 예산 조정 화면에서 사용)
      setStep("BUDGET_ANALYSIS");
    } catch (e) {
      alert(MSG.ALERT.SALARY_FAIL);
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = (val: string) => {
    const num = val.replace(/[^0-9]/g, "");
    if (!num) return "";
    return new Intl.NumberFormat("ko-KR").format(parseInt(num)) + " 원";
  };

  return (
    <div className="flex-1 flex flex-col h-[100dvh] bg-background relative px-6">
      <div className="flex-1 pt-10 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-y-auto">
        <h1 className="text-xl text-foreground mb-2 whitespace-pre-line font-bold">
          {MSG.TITLE.SALARY}
        </h1>
        <p className="text-muted-foreground mb-10 text-sm whitespace-pre-line">
          {MSG.DESC.SALARY}
        </p>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              급여액
            </label>
            <input
              type="text"
              value={formatAmount(salaryAmount)}
              onChange={(e) => setSalaryRaw(e.target.value)}
              placeholder={MSG.PLACEHOLDER.SALARY_AMOUNT}
              className="w-full p-4 bg-secondary/50 rounded-xl border border-transparent focus:border-primary focus:bg-background outline-none transition-all text-lg font-semibold"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              급여일
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                max="31"
                value={salaryDay}
                onChange={(e) => setSalaryDay(e.target.value)}
                placeholder={MSG.PLACEHOLDER.SALARY_DAY}
                className="flex-1 p-4 bg-secondary/50 rounded-xl border border-transparent focus:border-primary focus:bg-background outline-none transition-all text-lg font-semibold"
              />
              <span className="text-foreground font-medium">일</span>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto p-6 bg-gradient-to-t from-background via-background to-transparent z-20 flex flex-col items-center">
        <BottomCTA
          onClick={handleUpdateSalary}
          disabled={!salaryAmount || !salaryDay || loading}
        >
          {loading ? MSG.BTN.LOADING_SETUP : MSG.BTN.SALARY}
        </BottomCTA>
        <button
          className="mt-6 text-muted-foreground text-sm underline hover:text-foreground transition-colors"
          onClick={() => setStep("BUDGET_ANALYSIS")}
          disabled={loading}
        >
          {MSG.BTN.SKIP}
        </button>
      </div>
    </div>
  );
};
