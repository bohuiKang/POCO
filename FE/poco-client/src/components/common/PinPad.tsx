import { useState, useEffect } from "react";
import { ShieldCheck, ShieldAlert, Delete } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import Lottie from "lottie-react";
import successCheck from "@/assets/animations/success_check.json";

interface PinPadProps {
  onComplete: (pin: string) => void;
  mode?: "setup" | "verify";
  compact?: boolean;
}

type PinStep = "first" | "confirm" | "success" | "verify";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

export default function PinPad({ onComplete, mode = "setup", compact = false }: PinPadProps) {
  const [step, setStep] = useState<PinStep>(
    mode === "verify" ? "verify" : "first",
  );
  const [firstPin, setFirstPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [verifyPin, setVerifyPin] = useState("");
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
    } else if (step === "verify") {
      if (verifyPin.length < 6) {
        const next = verifyPin + num;
        setVerifyPin(next);
        if (next.length === 6) {
          setTimeout(() => onComplete(next), 300);
        }
      }
    }
  };

  const handleDelete = () => {
    if (step === "first") setFirstPin((prev) => prev.slice(0, -1));
    else if (step === "confirm") setConfirmPin((prev) => prev.slice(0, -1));
    else if (step === "verify") setVerifyPin((prev) => prev.slice(0, -1));
  };

  const currentPin =
    step === "first" ? firstPin : step === "confirm" ? confirmPin : verifyPin;

  if (step === "success") {
    return (
      <div className="flex-1 flex flex-col pt-24 pb-12 px-8 bg-background text-slate-900 relative overflow-hidden animate-in fade-in duration-700 h-full">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[40%] bg-primary/10 blur-[100px] rounded-full" />

        <div className="flex-1 flex flex-col justify-center text-center relative z-10">
          <div className="w-24 h-24 border border-emerald-50 shadow-emerald-500/10 flex items-center justify-center mx-auto mb-10 animate-in zoom-in-50 duration-700">
            <Lottie animationData={successCheck} loop={false} className="w-24 h-24" />
          </div>

          <h1 className="text-3xl mb-6 tracking-tight font-bold">
            POCO 인증서 발급이
            <br />
            완료되었습니다
          </h1>

          <p className="text-slate-400 text-base font-medium leading-relaxed max-w-[240px] mx-auto">
            이제 안전하게 나만의
            <br />
            금융 자산을 관리해보세요.
          </p>
        </div>

        <div className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto p-6 bg-gradient-to-t from-background to-transparent z-20">
          <BottomCTA
            onClick={() => onComplete(firstPin)}
            className="bg-primary text-white hover:bg-primary/90"
          >
            확인
          </BottomCTA>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex-1 flex flex-col bg-white relative min-h-full ${compact ? 'pt-2 pb-0' : 'pt-16 pb-12'}`}>
      <div className="px-6 flex flex-col items-center">
        {/* compact 모드에서는 아이콘 영역을 최소화하거나 마진을 대폭 줄임 */}
        <div className={`w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center ${compact ? 'mb-2 h-8 w-8' : 'mb-8'}`}>
          {isError ? (
            <ShieldAlert className={`text-destructive ${compact ? 'w-4 h-4' : 'w-6 h-6'}`} />
          ) : (
            <ShieldCheck className={`text-primary ${compact ? 'w-4 h-4' : 'w-6 h-6'}`} />
          )}
        </div>

        <h1 className={`${compact ? 'text-xl mb-1' : 'text-2xl mb-2'} text-slate-900`}>
          {step === "first"
            ? "간편 비밀번호 등록"
            : step === "confirm"
              ? "비밀번호 재확인"
              : "비밀번호 입력"}
        </h1>
        <p
          className={`text-sm ${compact ? 'mb-4' : 'mb-12'} ${isError ? "text-destructive" : "text-slate-400"}`}
        >
          {isError
            ? "비밀번호가 일치하지 않습니다. 다시 입력해주세요."
            : step === "first"
              ? "앞으로 사용할 PIN 번호 6자리를 설정하세요."
              : step === "confirm"
                ? "설정한 비밀번호를 한 번 더 입력해주세요."
                : "등록하신 PIN 번호 6자리를 입력해주세요."}
        </p>

        <div className={`flex gap-4 ${compact ? 'mb-6' : 'mb-16'}`}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${i < currentPin.length
                ? "bg-slate-900 border-slate-900 scale-125"
                : "bg-transparent border-slate-200"
                }`}
            />
          ))}
        </div>
      </div>

      <div className="mt-auto grid grid-cols-3 gap-0 border-t border-slate-50 pb-[env(safe-area-inset-bottom,_0px)]">
        {shuffledKeys.map((key, i) => (
          <button
            key={i}
            onClick={() => handleKeyPress(key)}
            className="h-20 text-2xl text-slate-900 active:bg-slate-50 transition-colors flex items-center justify-center font-semibold"
          >
            {key}
          </button>
        ))}
        <div className="h-20" />
        <button
          onClick={handleDelete}
          className="h-20 flex items-center justify-center text-slate-400 active:bg-slate-50 transition-colors"
        >
          <Delete className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
