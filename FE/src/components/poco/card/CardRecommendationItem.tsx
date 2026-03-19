import { ChevronRight } from "lucide-react";
import type { CardType } from "@/services/cardService";

interface CardRecommendationItemProps {
  card: CardType;
  onClick: () => void;
  isWinner?: boolean;
}

export default function CardRecommendationItem({ card, onClick, isWinner = false }: CardRecommendationItemProps) {
  return (
    <div 
      onClick={onClick} 
      className={`flex items-center gap-4 p-5 rounded-2xl cursor-pointer transition-all active:scale-[0.99] shadow-sm relative overflow-hidden group border ${
        isWinner ? 'bg-primary/5 border-primary' : 'bg-card border-border hover:border-primary/50'
      }`}
    >
      <div className={`w-12 h-16 rounded-lg flex-shrink-0 flex items-center justify-center text-[10px] font-black text-white shadow-md bg-gradient-to-br from-primary to-primary/60`}>
        POCO
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight">{card.bankName}</p>
          {isWinner && (
            <span className="text-[9px] font-black text-white bg-primary px-1.5 py-0.5 rounded-sm uppercase">
              Winner
            </span>
          )}
        </div>
        <p className="font-bold text-foreground leading-tight mb-1 group-hover:text-primary transition-colors">{card.name}</p>
        <p className="text-xs text-primary font-bold">
          {card.benefits[0]?.title}
        </p>
      </div>
      <ChevronRight className="w-5 h-5 text-muted-foreground opacity-50 group-hover:opacity-100 transition-opacity" />
      
      {isWinner && (
        <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 -mr-8 -mt-8 rounded-full blur-2xl" />
      )}
    </div>
  );
}
