import { useState } from "react";
import { onboardingService } from "@/services/onboardingService";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { ONBOARDING_MESSAGES as MSG } from "@/constants/messages/onboarding";
import BottomCTA from "@/components/common/BottomCTA";
import { Wallet } from "lucide-react";

export const InitialBudgetStep = () => {
  const { userId } = useAuthStore();
  const { setStep } = useOnboardingStore();
  const navigate = useNavigate();

  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSetupBudget = async () => {
    if (!amount || isNaN(Number(amount))) {
      alert(MSG.ALERT.INVALID_AMT);
      return;
    }
    if (!userId) {
      alert(MSG.ALERT.REQUIRE_INFO);
      return;
    }

    try {
      setLoading(true);
      const today = new Date();
      // 연월 형식 변경 (yyyy-MM -> yyyyMM)
      const yearMonth = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}`;

      await onboardingService.setupInitialBudget(userId, {
        yearMonth,
        totalBudgetAmount: Number(amount),
        budgetItems: [
          {
            mainCategoryId: 1, // 기본 카테고리 (기타/생활 등)
            allocatedAmount: Number(amount),
          },
        ],
      });

      // alert(MSG.ALERT.BUDGET_SUCCESS); // 깔끔한 UI 전환을 위해 생략 가능
      setStep("COMPLETED");
      navigate(PATHS.HOME, { replace: true });
    } catch (e) {
      alert(MSG.ALERT.BUDGET_FAIL);
    } finally {
      setLoading(false);
    }
  };

  const handleAmountChange = (val: string) => {
    const numeric = val.replace(/[^0-9]/g, "");
    setAmount(numeric);
  };

  const isValid = amount && Number(amount) > 0;

  return (
    <div className="flex-1 flex flex-col h-[100dvh] bg-background relative px-6 sm:px-6">
      <div className="flex-1 pt-10 pb-32 animate-in fade-in slide-in-from-right-4 duration-500 overflow-y-auto">
        <h1 className="text-xl text-foreground mb-2 tracking-tight transition-all">
          {MSG.TITLE.BUDGET}
        </h1>
        <p className="text-muted-foreground mb-8 text-xs leading-relaxed font-medium whitespace-pre-line">
          {MSG.DESC.BUDGET}
        </p>

        <div className="bg-primary/5 p-4 rounded-xl mb-10 border border-primary/10 space-y-3 shadow-sm">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-primary" />
            <p className="text-xs text-slate-700">
              이번 달부터 적용될 한 달 예산을 설정합니다.
            </p>
          </div>
          <p className="text-[10px] text-slate-400 font-medium tracking-tight bg-white/50 p-2 rounded-lg border border-slate-100 leading-relaxed">
            입력하신 금액을 기준으로 소비 리포트와 예산 관리 서비스가
            제공됩니다. <br />
            편안한 관리를 위해 실제 필요한 만큼 예상해서 입력해주세요!
          </p>
        </div>

        <div className="space-y-12">
          <div>
            <div className="flex justify-between items-center mb-4">
              <label className="text-[10px] text-slate-400 uppercase tracking-widest px-1">
                한 달 예산 금액
              </label>
            </div>
            <div className="relative">
              <input
                type="text"
                value={
                  amount === "0"
                    ? ""
                    : amount
                      ? Number(amount).toLocaleString()
                      : ""
                }
                onChange={(e) => handleAmountChange(e.target.value)}
                className="w-full text-2xl font-semibold bg-transparent border-b-2 border-slate-100 focus:border-primary transition-colors pb-3 outline-none"
                placeholder={MSG.PLACEHOLDER.BUDGET}
              />
              <span className="absolute right-0 bottom-3 text-xl text-slate-300 font-medium font-sans">
                원
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto p-6 bg-gradient-to-t from-background via-background to-transparent z-20">
        <BottomCTA onClick={handleSetupBudget} disabled={!isValid || loading}>
          {loading ? MSG.BTN.LOADING_SETUP : MSG.BTN.FINISH}
        </BottomCTA>
      </div>
    </div>
  );
};
