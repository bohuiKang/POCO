import { Edit3 } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import SectionTitle from "@/components/common/SectionTitle";
import type { BudgetCategory } from "./BudgetRecommendationCard";

interface BudgetEditFormProps {
  categories: BudgetCategory[];
  totalBudget: number;
  onNext: () => void;
}

export default function BudgetEditForm({ categories, totalBudget, onNext }: BudgetEditFormProps) {
  return (
    <div className="flex flex-col h-full pt-10">
      <SectionTitle 
        title="내 예산안" 
        subtitle="금액을 직접 수정할 수 있어요" 
      />

      <div className="space-y-3 mb-auto">
        {categories.map((cat, i) => (
          <div 
            key={i} 
            className="flex items-center justify-between p-4 bg-card border border-border rounded-2xl cursor-pointer hover:border-primary transition-colors active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${cat.color}`} />
              <div className="text-left">
                <p className="font-medium text-foreground">{cat.name}</p>
                <p className="text-xs text-muted-foreground">{cat.percentage}%</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">{cat.amount.toLocaleString()}원</span>
              <Edit3 className="w-4 h-4 text-muted-foreground" />
            </div>
          </div>
        ))}

        <div className="mt-6 p-4 bg-secondary rounded-2xl">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground font-medium">총 예산</span>
            <span className="font-bold text-foreground text-lg">{totalBudget.toLocaleString()}원</span>
          </div>
        </div>
      </div>

      <BottomCTA onClick={onNext}>
        예산 설정 완료
      </BottomCTA>
    </div>
  );
}
