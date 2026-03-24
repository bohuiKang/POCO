import { useEffect, useState } from "react";
import { useOnboardingStore } from "@/store/useOnboardingStore";

export const MyDataSyncingStep = () => {
  const { setStep } = useOnboardingStore();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + 2;
      });
    }, 60);

    return () => clearInterval(timer);
  }, []);

  // progress 완료되면 다음 스텝으로 이동
  useEffect(() => {
    if (progress >= 100) {
      const timeout = setTimeout(() => {
        setStep("ACCOUNT_SELECTION");
      }, 400);
      return () => clearTimeout(timeout);
    }
  }, [progress, setStep]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 pt-10 pb-6 min-h-[100dvh] bg-background">
      <div className="w-full max-w-xs space-y-8 text-center">
        {/* 스피너 */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>

        <div className="space-y-3">
          <h1 className="text-xl font-bold text-foreground">
            금융 데이터를 불러오고 있습니다
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            계좌, 잔액, 거래내역을 안전하게
            <br />
            동기화하고 있어요.
          </p>
        </div>

        {/* 프로그레스 바 */}
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-8">
          <div
            className="h-full bg-primary transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs font-bold text-primary/40 uppercase tracking-widest">
          {progress}% Complete
        </p>
      </div>
    </div>
  );
};
