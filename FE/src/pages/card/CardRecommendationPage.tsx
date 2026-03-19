import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import BottomCTA from "@/components/common/BottomCTA";
import { fetchRecommendedCards } from "@/services/cardService";

import CardRecommendationIntro from "@/components/poco/card/CardRecommendationIntro";
import CardRecommendationItem from "@/components/poco/card/CardRecommendationItem";
import type { RecommendedCardType } from "@/components/poco/card/CardRecommendationItem";
import CardDetailSheet from "@/components/poco/card/CardDetailSheet";

type CardRecommendStep = "intro" | "result" | "detail";

export default function CardRecommendationPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<CardRecommendStep>("intro");
  const [selectedCard, setSelectedCard] = useState<RecommendedCardType | null>(null);
  
  const [recommendCards, setRecommendCards] = useState<RecommendedCardType[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (step === "result" && recommendCards.length === 0) {
      setIsLoading(true);
      fetchRecommendedCards().then((data) => {
        setRecommendCards(data);
        setIsLoading(false);
      });
    }
  }, [step, recommendCards.length]);

  const handleCardClick = (card: RecommendedCardType) => {
    setSelectedCard(card);
    setStep("detail");
  };

  const renderStep = () => {
    switch (step) {
      case "intro":
        return <CardRecommendationIntro onAnalyze={() => setStep("result")} />;
      case "result":
        if (isLoading) {
          return <div className="flex min-h-screen items-center justify-center text-primary">분석 중...</div>;
        }
        return (
          <div className="flex flex-col h-full pt-10">
            <div className="flex-1">
              <h1 className="text-xl font-bold text-foreground mb-2">
                SSAFY님을 위한<br />맞춤 카드 추천
              </h1>
              <p className="text-muted-foreground mb-8">
                소비 내역을 분석하여 가장 혜택이 좋은<br />카드를 찾았어요
              </p>

              <div className="space-y-4 mb-20">
                {recommendCards.map((card) => (
                  <CardRecommendationItem 
                    key={card.id} 
                    card={card} 
                    onClick={() => handleCardClick(card)} 
                  />
                ))}
              </div>
            </div>

            <BottomCTA variant="outline" onClick={() => navigate(PATHS.HOME)}>
              다음에 할게요
            </BottomCTA>
          </div>
        );
      case "detail":
        if (!selectedCard) return null;
        return (
          <CardDetailSheet 
            card={selectedCard} 
            onApply={() => {
              alert("카드 발급 페이지로 이동합니다. (Mock)");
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
    <div className="flex min-h-screen flex-col bg-background px-6 pb-6 max-w-screen-sm mx-auto">
      {renderStep()}
    </div>
  );
}
