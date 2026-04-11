import { useEffect } from "react";

interface LoadingStepProps {
  onNext: () => void;
}

export default function LoadingStep({ onNext }: LoadingStepProps) {
  // 실제 서비스라면 API 호출(Polling 등)을 대기하다가 완료 시 넘어갑니다. (목업에서는 3초 대기)
  useEffect(() => {
    const timer = setTimeout(() => {
      onNext();
    }, 2500);
    return () => clearTimeout(timer);
  }, [onNext]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center pt-10">
      <div className="w-40 h-40 bg-primary/10 rounded-3xl flex flex-col items-center justify-center mb-8 animate-pulse shadow-sm">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-primary font-semibold">연동중...</p>
      </div>
      <p className="text-muted-foreground text-center mb-8 leading-relaxed">
        금융 정보를 안전하게 연동하고 있어요<br />잠시만 기다려주세요
      </p>
      <button 
        onClick={onNext} 
        className="text-muted-foreground/50 hover:text-muted-foreground text-sm underline pb-6 transition-colors"
      >
        (개발용 스킵)
      </button>
    </div>
  );
}
