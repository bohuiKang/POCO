import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

interface AIAnalysisStepProps {
  onNext: () => void;
}

export default function AIAnalysisStep({ onNext }: AIAnalysisStepProps) {
  const [step, setStep] = useState(0);
  const steps = [
    "최근 3개월 지출 내역을 분석 중입니다...",
    "주거래 계좌의 규칙적인 입금 내역을 확인 중입니다.",
    "소비 패턴별 예산 비중을 계산하고 있습니다.",
    "나만의 맞춤형 포코 예산안을 생성 중입니다!"
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= steps.length - 1) {
            clearInterval(timer);
            setTimeout(onNext, 1000);
            return prev;
        }
        return prev + 1;
      });
    }, 1500);

    return () => clearInterval(timer);
  }, [onNext, steps.length]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-8 h-full bg-background -mx-6">
      <div className="w-full text-center space-y-10">
        <div className="relative w-24 h-24 mx-auto">
            <div className="absolute inset-0 rounded-[32px] bg-primary/10 animate-pulse"></div>
            <div className="absolute inset-4 rounded-2xl bg-primary flex items-center justify-center shadow-xl shadow-primary/20 animate-bounce">
                <Sparkles className="w-8 h-8 text-white fill-white" />
            </div>
            {/* Orbiting circles */}
            <div className="absolute top-0 left-1/2 w-4 h-4 bg-primary/40 rounded-full -translate-x-1/2 -translate-y-1/2 animate-[ping_2s_infinite]"></div>
            <div className="absolute bottom-0 left-1/2 w-4 h-4 bg-primary/40 rounded-full -translate-x-1/2 translate-y-1/2 animate-[ping_2s_infinite_700ms]"></div>
        </div>

        <div className="space-y-3 min-h-[4rem]">
            <h1 className="text-2xl font-black text-foreground tracking-tight">POCO AI Analysis</h1>
            <p className="text-primary font-bold text-sm animate-in fade-in slide-in-from-bottom-2 duration-500" key={step}>
                {steps[step]}
            </p>
        </div>

        <div className="flex justify-center gap-1.5">
            {steps.map((_, i) => (
                <div 
                    key={i} 
                    className={`h-1 rounded-full transition-all duration-500 ${
                        i <= step ? 'w-8 bg-primary' : 'w-2 bg-slate-100'
                    }`} 
                />
            ))}
        </div>
      </div>
    </div>
  );
}
