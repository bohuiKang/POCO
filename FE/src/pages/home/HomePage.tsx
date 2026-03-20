import { useEffect } from "react";
import { useAccountStore } from "@/store/useAccountStore";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useSalaryFlowStore } from "@/store/useSalaryFlowStore";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { Sparkles, ArrowRight, TrendingUp } from "lucide-react";
import { useOnboardingStore } from "@/store/useOnboardingStore";

import MainAccountSection from "./components/MainAccountSection";
import CategoryAccountSection from "./components/CategoryAccountSection";

export default function HomePage() {
  const navigate = useNavigate();
  const { accounts, budgets, isLoading, isBudgetLoading, fetchAccounts, fetchBudgets } = useAccountStore();
  const { salaryDay } = useBudgetStore();
  const { currentStep, startFlow } = useSalaryFlowStore();
  const resetOnboarding = useOnboardingStore((state) => state.resetOnboarding);

  useEffect(() => {
    fetchAccounts();
    fetchBudgets();
  }, [fetchAccounts, fetchBudgets]);

  const primaryAccount = accounts.find((acc) => acc.isPrimary) || accounts[0];

  // 급여일 체크 로직 (데모를 위해 현재는 강제 활성화)
  const today = new Date().getDate().toString();
  const isSalaryDay = true; // 데모를 위해 강제 활성화 (실제: today === salaryDay)
  
  console.log("Debug - Today:", today, "Salary Day:", salaryDay);

  const handleStartSalaryFlow = () => {
    startFlow();
    navigate(PATHS.SALARY_FLOW_SURPLUS);
  };

  const handleCheckOnboarding = () => {
    resetOnboarding();
    navigate(PATHS.ONBOARDING);
  };

  return (
    <div className="flex flex-col h-full gap-6 pb-8">
      {/* 급여일 배너 (Trigger) */}
      {isSalaryDay && currentStep === "NONE" && (
        <section className="animate-in slide-in-from-top-4 duration-500">
          <button
            onClick={handleStartSalaryFlow}
            className="w-full relative overflow-hidden bg-gradient-to-r from-primary to-primary-focus p-6 rounded-[2rem] flex items-center justify-between group active:scale-[0.98] transition-all shadow-xl shadow-primary/20"
          >
            <div className="flex flex-col items-start gap-1 z-10">
              <div className="flex items-center gap-1.5 mb-1 px-2 py-0.5 bg-white/20 rounded-full">
                <Sparkles className="w-3 h-3 text-white fill-white" />
                <span className="text-[9px] font-black text-white uppercase tracking-wider">Salary Day</span>
              </div>
              <h3 className="text-lg font-black text-white text-left leading-tight">
                오늘 POCO님 급여가<br />입금되었습니다! 🎉
              </h3>
              <p className="text-[11px] font-bold text-white/70 mt-1 flex items-center gap-1">
                잉여 자산 투자하러 가기 <ArrowRight className="w-3 h-3" />
              </p>
            </div>
            
            <div className="relative flex items-center justify-center w-14 h-14 bg-white/10 rounded-2xl z-10 backdrop-blur-sm">
              <TrendingUp className="w-7 h-7 text-white" />
            </div>

            {/* Background pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 -mr-10 -mt-10 rounded-full blur-2xl group-hover:scale-110 transition-transform" />
          </button>
        </section>
      )}

      {isLoading ? (
        <div className="h-40 flex items-center justify-center text-primary animate-pulse">
          계좌 정보를 불러오는 중...
        </div>
      ) : (
        <MainAccountSection account={primaryAccount} />
      )}

      {isBudgetLoading ? (
        <div className="h-40 flex items-center justify-center text-primary animate-pulse">
          예산 정보를 불러오는 중...
        </div>
      ) : (
        <CategoryAccountSection budgets={budgets} />
      )}

      {/* Dev Preview Actions */}
      <section className="mt-4 pt-6 pb-12 border-t border-slate-100">
        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-4 text-center">Dev Preview Only</p>
        <button
          onClick={handleCheckOnboarding}
          className="w-full h-16 rounded-2xl border-2 border-slate-100 bg-white flex items-center justify-center gap-3 active:scale-[0.98] active:bg-slate-50 transition-all group"
        >
          <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
            <Sparkles className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors" />
          </div>
          <span className="text-sm font-black text-slate-600 group-hover:text-primary transition-colors">신규 가입 프로세스 확인</span>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
        </button>
      </section>
    </div>
  );
}
