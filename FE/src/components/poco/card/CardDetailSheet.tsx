import { Star, ArrowRightLeft, CheckCircle2 } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import type { CardType } from "@/services/cardService";

interface CardDetailSheetProps {
  card: CardType;
  onApply: () => void;
  onClose: () => void;
}

export default function CardDetailSheet({ card, onApply, onClose }: CardDetailSheetProps) {
  // Mock current card for comparison
  const currentCard = {
    name: "하나 1Q 카드",
    benefit: "전 가맹점 0.7% 적립",
    pickingRate: 0.7,
  };

  const recommendedRate = 3.2; // Mocked calculated picking rate

  return (
    <div className="flex flex-col h-full bg-background animate-in slide-in-from-bottom duration-500">
      <div className="flex-1 overflow-y-auto pb-32">
        {/* 상단 카드 이미지 및 기본 정보 */}
        <div className="flex flex-col items-center py-10 px-6 bg-gradient-to-b from-primary/5 to-background">
          <div className="w-40 h-24 rounded-xl mb-6 flex items-center justify-center text-xl font-black text-white shadow-2xl bg-gradient-to-br from-primary to-primary/70 transform -rotate-3">
             POCO
          </div>
          <p className="text-[10px] font-black text-primary mb-1 uppercase tracking-widest">{card.bankName}</p>
          <h1 className="text-2xl font-black text-foreground mb-2 text-center">{card.name}</h1>
          <p className="text-sm font-bold text-muted-foreground text-center">
            전월 실적 {card.previousMonthRecord?.toLocaleString()}원 이상
          </p>
        </div>

        {/* 비교 분석 대시보드 (Screen 9-3 스타일) */}
        <div className="mx-6 mb-8 p-6 bg-secondary/30 rounded-3xl border border-primary/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3">
             <div className="px-2 py-1 bg-primary text-white text-[8px] font-black rounded-full">BEST CHOICE</div>
          </div>
          
          <h3 className="text-sm font-black text-foreground mb-6 flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-primary" />
            기존 카드와 비교해봤어요
          </h3>

          <div className="grid grid-cols-2 gap-8 relative">
             {/* Divider */}
             <div className="absolute left-1/2 top-4 bottom-4 w-px bg-border/50" />
             
             <div className="text-center">
                <p className="text-[10px] font-bold text-muted-foreground mb-1">기존 카드</p>
                <p className="text-xs font-black text-foreground/60 mb-2 truncate">{currentCard.name}</p>
                <div className="inline-block px-3 py-1 bg-secondary rounded-lg">
                   <span className="text-lg font-black text-foreground/50">{currentCard.pickingRate}%</span>
                </div>
             </div>

             <div className="text-center">
                <p className="text-[10px] font-bold text-primary mb-1">추천 카드</p>
                <p className="text-xs font-black text-primary mb-2 truncate">{card.name}</p>
                <div className="inline-block px-3 py-1 bg-primary/20 rounded-lg">
                   <span className="text-lg font-black text-primary">{recommendedRate}%</span>
                </div>
             </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border/50 text-center">
             <p className="text-sm font-bold text-foreground">
                매달 약 <span className="text-primary font-black">42,000원</span> 더 아낄 수 있어요!
             </p>
          </div>
        </div>

        {/* 혜택 상세 리스트 */}
        <div className="px-6 space-y-8">
          <h3 className="font-black text-lg text-foreground flex items-center gap-2">
            <Star className="w-5 h-5 text-primary fill-primary" />
            상세 혜택
          </h3>
          
          <div className="space-y-6">
            {card.benefits.map((benefit, idx) => (
               <div key={idx} className="flex gap-4 group">
                  <div className="w-10 h-10 rounded-2xl bg-primary/5 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                     <CheckCircle2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                       <p className="font-black text-foreground">{benefit.title}</p>
                       {benefit.percentage && (
                          <span className="text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
                             {benefit.percentage}%
                          </span>
                       )}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{benefit.description}</p>
                  </div>
               </div>
            ))}
          </div>

          <div className="mt-8 py-6 px-4 bg-secondary/20 rounded-2xl">
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="text-muted-foreground font-bold">연회비</span>
              <span className="font-black text-foreground">{card.annualFee.toLocaleString()}원</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-bold">국내외 겸용</span>
              <span className="font-black text-foreground">VISA / Mastercard</span>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent pt-10">
        <BottomCTA onClick={onApply}>
          지금 바로 신청하기
        </BottomCTA>
      </div>
      
      <button 
        onClick={onClose}
        className="fixed top-6 right-6 text-muted-foreground p-2 bg-secondary/80 backdrop-blur-md rounded-full hover:bg-secondary transition-all active:scale-90 z-50 shadow-sm"
      >
        ✕
      </button>
    </div>
  );
}
