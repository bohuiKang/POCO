import Lottie from "lottie-react";
import successCheckAnim from "@/assets/animations/success_check.json";
import pocoLogo from "@/assets/POCO_logo.png";
import { Check } from "lucide-react";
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

  const summaryItems = [
    "마이데이터 연동 완료",
    "주거래 계좌 설정 완료",
    "월 예산 계획 설정 완료",
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-8 min-h-[100dvh] bg-background relative overflow-hidden">
      {/* 배경 효과 */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[40%] bg-primary/8 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[35%] bg-primary/6 blur-[100px] rounded-full pointer-events-none" />

      <div className="flex-1 flex flex-col justify-center items-center text-center relative z-10 w-full">
        {/* 완료 애니메이션 */}
        <div className="relative mb-10">
          <div className="w-28 h-28 mx-auto">
            <Lottie animationData={successCheckAnim} loop={false} className="w-full h-full" />
          </div>
        </div>

        <h1 className="text-3xl font-black text-foreground mb-4 tracking-tight leading-tight">
          예산 설정 완료!
        </h1>

        <p className="text-muted-foreground text-sm leading-relaxed max-w-[260px] mb-12">
          이제 POCO와 함께
          <br />
          스마트한 소비 관리를 시작해보세요.
          <br />
          <span className="text-primary font-semibold">오늘부터 바로 적용</span>됩니다!
        </p>

        {/* 요약 카드 */}
        <div className="w-full max-w-xs bg-white/40 backdrop-blur-sm border border-slate-100 rounded-3xl p-6 text-left space-y-3.5 mb-2 shadow-sm">
          {summaryItems.map((text) => (
            <div key={text} className="flex items-center gap-3 text-[13px] text-slate-600 font-bold">
              <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-emerald-500 stroke-[3]" />
              </div>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto p-6 bg-gradient-to-t from-background via-background to-transparent z-20 flex flex-col items-center">
        <BottomCTA onClick={handleStart}>
          <div className="flex items-center justify-center gap-2">
            <img src={pocoLogo} alt="POCO" className="w-5 h-5 object-contain" />
            <span>POCO 시작하기</span>
          </div>
        </BottomCTA>
      </div>
    </div>
  );
};
