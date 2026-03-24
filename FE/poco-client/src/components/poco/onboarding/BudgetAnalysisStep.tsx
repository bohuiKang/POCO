import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { onboardingService } from "@/services/onboardingService";

const STEPS = [
  "최근 소비 내역을 분석 중입니다...",
  "주거래 계좌의 입금 패턴을 확인 중입니다.",
  "소비 카테고리별 비중을 계산하고 있습니다.",
  "나만의 맞춤형 POCO 예산안을 생성 중입니다!",
];

export const BudgetAnalysisStep = () => {
  const { setStep, setBudgetRecommendationId } = useOnboardingStore();
  const [stepIdx, setStepIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const apiCalledRef = useRef(false);

  useEffect(() => {
    // 메시지 순차 표시 (UI용)
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= STEPS.length - 1) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // API 호출 (중복 방지)
    if (apiCalledRef.current) return;
    apiCalledRef.current = true;

    const today = new Date();
    const yearMonth = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}`;

    onboardingService.createBudgetRecommendation(yearMonth)
      .then((res) => {
        const rec = res?.data ?? res;
        if (rec?.budgetRecommendationId) {
          setBudgetRecommendationId(rec.budgetRecommendationId);
        }
        // 최소 6초 후 다음 단계로 (애니메이션이 보이도록)
        setTimeout(() => setStep("BUDGET_REVIEW"), 6500);
      })
      .catch((err) => {
        console.error("AI 예산 추천 실패:", err);
        setError("AI 분석에 실패했습니다. 기본 추천안을 사용합니다.");
        setTimeout(() => setStep("BUDGET_REVIEW"), 2000);
      });
  }, [setBudgetRecommendationId, setStep]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-8 min-h-[100dvh] bg-background">
      <div className="w-full text-center space-y-10">
        {/* Animated icon */}
        <div className="relative w-24 h-24 mx-auto">
          <div className="absolute inset-0 rounded-[32px] bg-primary/10 animate-pulse" />
          <div className="absolute inset-4 rounded-2xl bg-primary flex items-center justify-center shadow-xl shadow-primary/20 animate-bounce">
            <Sparkles className="w-8 h-8 text-white fill-white" />
          </div>
          <div className="absolute top-0 left-1/2 w-4 h-4 bg-primary/40 rounded-full -translate-x-1/2 -translate-y-1/2 animate-ping" />
          <div className="absolute bottom-0 left-1/2 w-4 h-4 bg-primary/40 rounded-full -translate-x-1/2 translate-y-1/2 animate-ping [animation-delay:700ms]" />
        </div>

        <div className="space-y-3 min-h-[4rem]">
          <h1 className="text-2xl font-black text-foreground tracking-tight">POCO AI Analysis</h1>
          {error ? (
            <p className="text-orange-400 font-bold text-sm">{error}</p>
          ) : (
            <p
              key={stepIdx}
              className="text-primary font-bold text-sm animate-in fade-in slide-in-from-bottom-2 duration-500"
            >
              {STEPS[stepIdx]}
            </p>
          )}
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-500 ${
                i <= stepIdx ? "w-8 bg-primary" : "w-2 bg-slate-100"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
