import { CreditCard } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

interface CardRecommendationIntroProps {
  onAnalyze: () => void;
}

export default function CardRecommendationIntro({ onAnalyze }: CardRecommendationIntroProps) {
  return (
    <div className="flex flex-col h-full pt-20">
      <div className="flex-1 text-center">
        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
          <CreditCard className="w-12 h-12 text-primary drop-shadow-sm" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-4 leading-snug">
          내 소비 패턴에 딱 맞는<br />
          신용카드를 찾아드릴게요
        </h1>
        <p className="text-muted-foreground mb-8">
          지난 3개월간의 소비 내역을 분석하여<br />
          가장 혜택이 큰 카드를 추천합니다
        </p>

        <div className="bg-secondary/50 rounded-2xl p-6 text-left mx-6 border border-border">
          <h3 className="font-semibold text-foreground mb-3 text-sm flex items-center gap-2">
            <span className="w-1 h-3.5 bg-primary rounded-full inline-block" />
            분석 포인트
          </h3>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              자주 가는 가맹점 혜택 매칭
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              월평균 소비 금액 기반 피킹률 계산
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              또래가 많이 발급받은 인기 카드
            </li>
          </ul>
        </div>
      </div>

      <BottomCTA onClick={onAnalyze}>
        맞춤 카드 분석하기
      </BottomCTA>
    </div>
  );
}
