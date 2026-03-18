import { Check } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

interface CompleteStepProps {
  onComplete: () => void;
}

export default function CompleteStep({ onComplete }: CompleteStepProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center pt-10">
      <div className="w-48 h-48 bg-primary/10 rounded-3xl flex flex-col items-center justify-center mb-10 shadow-sm">
        <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-4 shadow-md">
          <Check className="w-8 h-8 text-primary-foreground" />
        </div>
        <p className="text-lg font-bold text-primary">연동 완료!</p>
      </div>
      
      <p className="text-xl font-bold text-foreground mb-3 text-center">
        6개의 금융기관이<br/>성공적으로 연동되었어요
      </p>
      <p className="text-muted-foreground text-center mb-8 leading-relaxed">
        이제 흩어진 자산을 한눈에 모아보고<br/>
        나만의 소비 계획을 세워보세요
      </p>
      
      <BottomCTA onClick={onComplete}>
        예산 설정하러 가기
      </BottomCTA>
    </div>
  );
}
