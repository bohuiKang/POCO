import { useEffect, useState } from "react";

interface SyncingStepProps {
  onNext: () => void;
}

export default function SyncingStep({ onNext }: SyncingStepProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          onNext();
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(timer);
  }, [onNext]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 pt-10 pb-6 h-full bg-background -mx-6">
      <div className="w-full max-w-xs space-y-8 text-center">
        <div className="relative w-24 h-24 mx-auto mb-8">
            <div className="absolute inset-0 rounded-full border-4 border-slate-50"></div>
            <div 
                className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"
            ></div>
        </div>
        
        <div className="space-y-3">
          <h1 className="text-xl font-bold text-foreground">금융 데이터를 불러오고 있습니다</h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            계좌, 잔액, 거래내역을 안전하게<br />동기화하고 있어요.
          </p>
        </div>

        <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden mt-8">
          <div 
            className="h-full bg-primary transition-all duration-300 ease-out" 
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs font-black text-primary/40 uppercase tracking-widest">{progress}% Complete</p>
      </div>
    </div>
  );
}
