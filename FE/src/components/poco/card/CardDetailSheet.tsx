import { Star } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import type { RecommendedCardType } from "./CardRecommendationItem";

interface CardDetailSheetProps {
  card: RecommendedCardType;
  onApply: () => void;
  onClose: () => void;
}

export default function CardDetailSheet({ card, onApply, onClose }: CardDetailSheetProps) {
  return (
    <div className="flex flex-col h-full pt-10">
      <div className="flex-1 overflow-y-auto pb-24">
        {/* 상단 카드 요약 */}
        <div className="flex flex-col items-center mb-8 px-6">
          <div className={`w-32 h-48 rounded-2xl mb-6 flex items-center justify-center text-xl font-bold text-white shadow-xl ${card.image}`}>
            CARD
          </div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{card.company}</p>
          <h1 className="text-2xl font-bold text-foreground mb-2 text-center">{card.name}</h1>
          <p className="text-primary font-semibold text-center">{card.benefit}</p>
        </div>

        {/* 혜택 상세 리스트 */}
        <div className="bg-card border border-border rounded-t-3xl p-6 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)] h-full">
          <h3 className="font-bold text-lg text-foreground mb-6 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
            주요 혜택
          </h3>
          
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-orange-500 font-bold text-sm">식음료</span>
              </div>
              <div>
                <p className="font-bold text-foreground">모든 음식점 5% 할인</p>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">스타벅스, 투썸플레이스 등 결제 시 50% 청구할인 (월 최대 1만원)</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-blue-500 font-bold text-sm">교통</span>
              </div>
              <div>
                <p className="font-bold text-foreground">대중교통 10% 적립</p>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">버스, 지하철, 택시 이용 시 월 최대 5천 포인트 적립</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-primary font-bold text-sm">온라인</span>
              </div>
              <div>
                <p className="font-bold text-foreground">네이버페이 5% 포인트</p>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">네이버페이 간편결제 등록 후 사용 시 5% 추가 적립</p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-muted-foreground font-medium">연회비</span>
              <span className="font-semibold text-foreground">{card.annualFee}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground font-medium">전월실적</span>
              <span className="font-semibold text-foreground">30만원 이상</span>
            </div>
          </div>
        </div>
      </div>

      <BottomCTA onClick={onApply}>
        카드 발급하러 가기
      </BottomCTA>
      
      {/* 바텀 시트/모달 느낌을 위해 뒤로가기 임시 버튼 제공 */}
      <button 
        onClick={onClose}
        className="fixed top-6 right-6 text-muted-foreground p-2 bg-secondary rounded-full hover:bg-secondary/80 transition-colors z-50"
      >
        ✕
      </button>
    </div>
  );
}
