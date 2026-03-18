import { Wallet } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

interface WelcomeStepProps {
  onNext: () => void;
}

export default function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <div className="flex-1 flex flex-col justify-center text-center">
      <div className="flex-1 flex flex-col justify-center">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-8">
          <Wallet className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-3 text-balance">
          당신의 소비를<br />관리해드립니다
        </h1>
        <p className="text-muted-foreground text-base">
          똑똑한 예산 관리의 시작
        </p>
      </div>
      <BottomCTA onClick={onNext}>
        시작하기
      </BottomCTA>
    </div>
  );
}
