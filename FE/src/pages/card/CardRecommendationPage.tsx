import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import BottomCTA from "@/components/common/BottomCTA";
import { useReportStore } from "@/store/useReportStore";

import CardRecommendationIntro from "@/components/poco/card/CardRecommendationIntro";
import CardRecommendationItem from "@/components/poco/card/CardRecommendationItem";
import type { CardType } from "@/services/cardService";
import CardDetailSheet from "@/components/poco/card/CardDetailSheet";
import { Sparkles, BrainCircuit } from "lucide-react";

type CardRecommendStep = "intro" | "result" | "detail";

export default function CardRecommendationPage() {
  const navigate = useNavigate();
  const { recommendedCards, isAnalyzing, recommendCards } = useReportStore();
  
  const [step, setStep] = useState<CardRecommendStep>("intro");
  const [selectedCard, setSelectedCard] = useState<CardType | null>(null);

  const startAnalysis = async () => {
    setStep("result");
    await recommendCards();
  };

  const handleCardClick = (card: CardType) => {
    setSelectedCard(card);
    setStep("detail");
  };

  const renderStep = () => {
    switch (step) {
      case "intro":
        return <CardRecommendationIntro onAnalyze={startAnalysis} />;
      case "result":
        if (isAnalyzing) {
          return (
            <div className="flex flex-col min-h-screen items-center justify-center p-10 text-center animate-in fade-in duration-500">
              <div className="relative w-20 h-20 mb-8">
                 <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
                 <div className="relative flex items-center justify-center w-full h-full bg-primary/10 rounded-full">
                    <BrainCircuit className="w-10 h-10 text-primary animate-pulse" />
                 </div>
              </div>
              <h2 className="text-xl font-black text-foreground mb-3">소비 패턴 분석 중</h2>
              <p className="text-sm font-bold text-muted-foreground leading-relaxed">
                가장 혜택이 많은 최적의 카드를<br />선임 연구원이 찾고 있어요
              </p>
            </div>
          );
        }
        return (
          <div className="flex flex-col min-h-screen pt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                 <Sparkles className="w-5 h-5 text-primary fill-primary" />
                 <span className="text-xs font-black text-primary uppercase tracking-widest">Analysis Result</span>
              </div>
              <h1 className="text-2xl font-black text-foreground mb-3 leading-tight">
                SSAFY님께 딱 맞는<br />카드를 찾았어요!
              </h1>
              <p className="text-sm font-bold text-muted-foreground mb-10 leading-relaxed">
                가장 많이 소비하시는 카테고리에서<br />최대의 혜택을 누릴 수 있는 카드입니다.
              </p>

              <div className="space-y-4 mb-24">
                {recommendedCards.map((card, idx) => (
                  <CardRecommendationItem 
                    key={card.id} 
                    card={card} 
                    isWinner={idx === 0}
                    onClick={() => handleCardClick(card)} 
                  />
                ))}
              </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent pt-10">
               <BottomCTA variant="outline" onClick={() => navigate(PATHS.HOME)}>
                 다음에 할게요
               </BottomCTA>
            </div>
          </div>
        );
      case "detail":
        if (!selectedCard) return null;
        return (
          <CardDetailSheet 
            card={selectedCard} 
            onApply={() => {
              alert("카드 발급 페이지로 이동합니다. (준비 중)");
              navigate(PATHS.HOME);
            }} 
            onClose={() => setStep("result")} 
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background px-6 pb-6 max-w-screen-sm mx-auto overflow-x-hidden">
      {renderStep()}
    </div>
  );
}
