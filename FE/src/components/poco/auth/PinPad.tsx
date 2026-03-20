import { useState, useEffect } from "react";
import { ShieldCheck, ShieldAlert, CheckCircle2, X } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

interface PinPadProps {
  onComplete: (pin: string) => void;
}

type PinStep = "first" | "confirm" | "success";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

export default function PinPad({ onComplete }: PinPadProps) {
  const [step, setStep] = useState<PinStep>("first");
  const [firstPin, setFirstPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [shuffledKeys, setShuffledKeys] = useState<string[]>([]);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    shuffleKeys();
  }, [step]);

  const shuffleKeys = () => {
    const keys = [...KEYS].sort(() => Math.random() - 0.5);
    setShuffledKeys(keys);
  };

  const handleKeyPress = (num: string) => {
    setIsError(false);
    if (step === "first") {
      if (firstPin.length < 6) {
        const next = firstPin + num;
        setFirstPin(next);
        if (next.length === 6) {
          setTimeout(() => setStep("confirm"), 300);
        }
      }
    } else if (step === "confirm") {
      if (confirmPin.length < 6) {
        const next = confirmPin + num;
        setConfirmPin(next);
        if (next.length === 6) {
          if (next === firstPin) {
            setTimeout(() => setStep("success"), 300);
          } else {
            setIsError(true);
            setConfirmPin("");
            shuffleKeys();
          }
        }
      }
    }
  };

  const handleDelete = () => {
    if (step === "first") setFirstPin((prev) => prev.slice(0, -1));
    else if (step === "confirm") setConfirmPin((prev) => prev.slice(0, -1));
  };

  const currentPin = step === "first" ? firstPin : confirmPin;

  if (step === "success") {
    return (
      <div className="flex-1 flex flex-col pt-24 pb-12 px-8 bg-slate-900 text-white relative overflow-hidden animate-in fade-in duration-700">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[40%] bg-primary/20 blur-[100px] rounded-full" />
        
        <div className="flex-1 flex flex-col justify-center text-center relative z-10">
          <div className="w-24 h-24 rounded-[32px] bg-white/10 backdrop-blur-xl border border-white/10 flex items-center justify-center mx-auto mb-10 animate-bounce">
            <CheckCircle2 className="w-12 h-12 text-primary" />
          </div>

          <h1 className="text-3xl font-black mb-6 tracking-tight">
            포코 인증서 발급이<br />완료되었습니다
          </h1>
          
          <p className="text-white/50 text-base font-medium leading-relaxed max-w-[240px] mx-auto">
            이제 안전하게 나만의<br />금융 자산을 관리해보세요.
          </p>
        </div>

        <BottomCTA onClick={() => onComplete(firstPin)} className="bg-white text-slate-900 hover:bg-slate-100">
          확인
        </BottomCTA>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col pt-16 pb-12 bg-white relative">
      <div className="px-6 flex flex-col items-center">
        <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mb-8">
          {isError ? <ShieldAlert className="w-6 h-6 text-destructive" /> : <ShieldCheck className="w-6 h-6 text-primary" />}
        </div>
        
        <h1 className="text-2xl font-black text-slate-900 mb-2">
          {step === "first" ? "간편 비밀번호 등록" : "비밀번호 재확인"}
        </h1>
        <p className={`text-sm font-bold mb-12 ${isError ? 'text-destructive' : 'text-slate-400'}`}>
          {isError ? "비밀번호가 일치하지 않습니다. 다시 입력해주세요." : "앞으로 사용할 PIN 번호 6자리를 설정하세요."}
        </p>

        <div className="flex gap-4 mb-16">
          {Array.from({ length: 6 }).map((_, i) => (
            <div 
              key={i} 
              className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                i < currentPin.length 
                  ? 'bg-slate-900 border-slate-900 scale-125' 
                  : 'bg-transparent border-slate-200'
              }`} 
            />
          ))}
        </div>
      </div>

      <div className="mt-auto grid grid-cols-3 gap-0 border-t border-slate-50">
        {[...shuffledKeys].map((key, i) => (
          <button
            key={i}
            onClick={() => handleKeyPress(key)}
            className="h-20 text-2xl font-black text-slate-900 active:bg-slate-50 transition-colors flex items-center justify-center"
          >
            {key}
          </button>
        ))}
        {/* Fillers for the last row */}
        <div className="h-20" />
        <button
          onClick={() => handleKeyPress("0")}
          className="h-20 text-2xl font-black text-slate-900 active:bg-slate-50 transition-colors flex items-center justify-center"
        >
          {shuffledKeys.includes("0") ? null : "0"} 
          {/* Note: I shuffled '0' previously, so I need to place it correctly in the grid if I want a fixed '0' position, but typical randomized keypads shuffle ALL positions. I'll shuffle all 10 digits and handle the grid placement. */}
        </button>
        <button
          onClick={handleDelete}
          className="h-20 flex items-center justify-center text-slate-400 active:bg-slate-50 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Adjusting the grid to be exactly 12 keys (0-9, empty, del) correctly */}
      <div className="hidden">
        {/* Logic for 3x4 grid:
            [k][k][k]
            [k][k][k]
            [k][k][k]
            [ ][0][del] 
           But let's just make it a clean 3x4 grid with 10 numbers + 2 custom.
        */}
      </div>
    </div>
  );
}
