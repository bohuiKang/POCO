import { CheckCircle2, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { PATHS } from "@/router/paths";
import BottomCTA from "@/components/common/BottomCTA";

export const BudgetCompleteStep = () => {
  const { setStep } = useOnboardingStore();
  const navigate = useNavigate();

  const handleStart = () => {
    setStep("COMPLETED");
    navigate(PATHS.HOME, { replace: true });
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-8 min-h-[100dvh] bg-background relative overflow-hidden">
      {/* 배경 효과 */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[40%] bg-primary/8 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[35%] bg-primary/6 blur-[100px] rounded-full pointer-events-none" />

      <div className="flex-1 flex flex-col justify-center items-center text-center relative z-10 w-full">
        {/* 완료 아이콘 */}
        <div className="relative mb-10">
          <div className="w-28 h-28 rounded-[36px] bg-white border border-emerald-50 shadow-xl shadow-emerald-500/10 flex items-center justify-center mx-auto animate-in zoom-in-50 duration-700">
            <CheckCircle2 className="w-14 h-14 text-emerald-500" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center animate-bounce">
            <Sparkles className="w-4 h-4 text-primary fill-primary" />
          </div>
        </div>

        <h1 className="text-3xl font-black text-foreground mb-4 tracking-tight leading-tight">
          예산 설정
          <br />
          완료!
        </h1>

        <p className="text-muted-foreground text-sm leading-relaxed max-w-[260px] mb-12">
          이제 POCO와 함께
          <br />
          스마트한 소비 관리를 시작해보세요.
          <br />
          <span className="text-primary font-semibold">오늘부터 바로 적용</span>됩니다!
        </p>

        {/* 요약 카드 */}
        <div className="w-full max-w-xs bg-primary/5 border border-primary/10 rounded-2xl p-5 text-left space-y-2 mb-2">
          {[
            { icon: "✅", text: "마이데이터 연동 완료" },
            { icon: "✅", text: "주거래 계좌 설정 완료" },
            { icon: "✅", text: "월 예산 계획 설정 완료" },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-3 text-sm text-foreground font-medium">
              <span>{item.icon}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto p-6 bg-gradient-to-t from-background via-background to-transparent z-20 flex flex-col items-center">
        <BottomCTA onClick={handleStart}>
          POCO 시작하기 🚀
        </BottomCTA>
      </div>
    </div>
  );
};
