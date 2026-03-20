import { CheckCircle2 } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

interface FinalCompleteStepProps {
  onNext: () => void;
  mainBank: string;
}

export default function FinalCompleteStep({ onNext, mainBank }: FinalCompleteStepProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 pt-10 pb-6 h-full bg-background -mx-6">
      <div className="w-full text-center space-y-8">
        <div className="flex justify-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center animate-in zoom-in duration-500">
                <CheckCircle2 className="w-10 h-10 text-primary" />
            </div>
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl font-black text-foreground">분배 설정이 완료되었습니다</h1>
          <p className="text-muted-foreground text-sm leading-relaxed px-4">
            주거래 계좌 <span className="text-primary font-bold">{mainBank}</span>를 바탕으로<br />
            확정된 비율 기준으로 각 카테고리 통장에 자동 분배 예정입니다.
          </p>
        </div>
      </div>

      <BottomCTA onClick={onNext}>
        시작하기
      </BottomCTA>
    </div>
  );
}
