import { CheckCircle2 } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

interface CompleteStepProps {
  onNext: () => void;
}

export default function CompleteStep({ onNext }: CompleteStepProps) {
  return (
    <div className="flex-1 flex flex-col pt-24 pb-12 px-8 bg-slate-50/50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[50%] bg-primary/10 blur-[120px] rounded-full" />
      
      <div className="flex-1 flex flex-col justify-center text-center relative z-10 animate-in zoom-in-95 fade-in duration-700">
        <div className="w-24 h-24 rounded-[32px] bg-white shadow-2xl shadow-primary/10 flex items-center justify-center mx-auto mb-10 border border-slate-100/50">
          <div className="w-16 h-16 rounded-[24px] bg-green-500 flex items-center justify-center shadow-lg shadow-green-500/20">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-black text-slate-900 mb-6 tracking-tight">
          가입이 완료되었습니다
        </h1>
        
        <p className="text-slate-500 text-base font-medium leading-relaxed max-w-[240px] mx-auto opacity-80">
          이제 본인 계좌를 인증하고<br />금융 데이터를 연결할게요.
        </p>
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
        <BottomCTA onClick={onNext}>
          계속하기
        </BottomCTA>
      </div>
    </div>
  );
}
