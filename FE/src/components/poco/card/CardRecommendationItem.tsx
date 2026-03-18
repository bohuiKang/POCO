import { ChevronRight } from "lucide-react";

export interface RecommendedCardType {
  id: string;
  name: string;
  company: string;
  image: string;
  benefit: string;
  annualFee: string;
  badge?: string;
}

interface CardRecommendationItemProps {
  card: RecommendedCardType;
  onClick: () => void;
}

export default function CardRecommendationItem({ card, onClick }: CardRecommendationItemProps) {
  return (
    <div 
      onClick={onClick} 
      className="flex items-center gap-4 p-5 bg-card border border-border rounded-2xl cursor-pointer hover:border-primary transition-all active:scale-[0.99] shadow-sm relative overflow-hidden group"
    >
      <div className={`w-12 h-16 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-bold text-white shadow-md ${card.image}`}>
        CARD
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-xs font-medium text-muted-foreground">{card.company}</p>
          {card.badge && (
            <span className="text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded-sm">
              {card.badge}
            </span>
          )}
        </div>
        <p className="font-bold text-foreground leading-tight mb-1 group-hover:text-primary transition-colors">{card.name}</p>
        <p className="text-xs text-primary font-medium">{card.benefit}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-muted-foreground opacity-50 group-hover:opacity-100 transition-opacity" />
    </div>
  );
}
