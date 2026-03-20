import { ShieldCheck } from "lucide-react";
import PinPad from "@/components/poco/auth/PinPad";

interface LoginStepProps {
  onComplete: () => void;
}

export default function LoginStep({ onComplete }: LoginStepProps) {
  const handleVerify = (pin: string) => {
    // 실제로는 서버에 PIN 검증 요청을 보냅니다.
    console.log("Verifying PIN:", pin);
    // 검증 성공 시
    onComplete();
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white -mx-6">
      <div className="pt-20 px-8 flex flex-col items-center">
        <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center mb-8 border border-slate-100 shadow-sm">
          <ShieldCheck className="w-8 h-8 text-primary" />
        </div>
        
        <h1 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">POCO 로그인</h1>
        <p className="text-sm font-bold text-slate-400 mb-12">등록하신 PIN 번호 6자리를 입력하세요.</p>
      </div>

      <div className="flex-1">
        <PinPad mode="verify" onComplete={handleVerify} />
      </div>
    </div>
  );
}
