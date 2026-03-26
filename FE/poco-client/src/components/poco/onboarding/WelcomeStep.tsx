import { Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WelcomeStepProps {
  onNext: () => void;
}

export const WelcomeStep = ({ onNext }: WelcomeStepProps) => {
  return (
    <div className="flex-1 flex flex-col pt-24 pb-12 px-8 relative overflow-hidden bg-background">
      {/* Premium Gradient Background Blurs */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[40%] bg-primary/20 blur-[100px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[40%] bg-accent/20 blur-[100px] rounded-full animate-pulse delay-700" />

      <div className="flex-1 flex flex-col justify-center text-center relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="w-24 h-24 rounded-[32px] bg-white shadow-2xl shadow-primary/10 flex items-center justify-center mx-auto mb-10 border border-slate-100/50 rotate-3 hover:rotate-0 transition-transform duration-500 group">
          <div className="w-16 h-16 rounded-[24px] bg-primary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
        </div>
        
        <h1 className="text-3xl font-black text-slate-900 mb-6 leading-[1.3] tracking-tighter">
          당신의 소비를<br />
          <span className="text-primary">완벽하게 관리</span>해드립니다
        </h1>
        
        <div className="flex items-center justify-center gap-3 mb-10">
          <div className="h-[1px] w-8 bg-slate-200" />
          <span className="text-sm font-black text-slate-400 tracking-[0.3em] uppercase">포코</span>
          <div className="h-[1px] w-8 bg-slate-200" />
        </div>

        <p className="text-slate-500 text-base font-medium leading-relaxed max-w-[200px] mx-auto opacity-80">
          똑똑한 AI가 제안하는<br />새로운 금융 라이브러리
        </p>
      </div>

      <div className="relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-500 mt-auto">
        <Button 
          onClick={onNext} 
          className="w-full h-16 rounded-2xl bg-slate-950 hover:bg-slate-900 text-white text-lg font-black gap-2 group shadow-xl shadow-slate-200"
        >
          포코 시작하기
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    </div>
  );
};
