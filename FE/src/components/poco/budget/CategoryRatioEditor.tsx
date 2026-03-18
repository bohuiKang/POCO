import { ChevronRight } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import SectionTitle from "@/components/common/SectionTitle";
import type { BudgetCategory } from "./BudgetRecommendationCard";

interface CategoryRatioEditorProps {
  categories: BudgetCategory[];
  onNext: () => void;
}

export default function CategoryRatioEditor({ categories, onNext }: CategoryRatioEditorProps) {
  return (
    <div className="flex flex-col h-full pt-10">
      <SectionTitle 
        title={<>카테고리 비율을<br />조절해보세요</>} 
        subtitle="각 카테고리를 눌러 비율을 수정할 수 있어요" 
      />

      <div className="space-y-3 mb-auto">
        {categories.map((cat, i) => (
          <button 
            key={i} 
            className="w-full flex items-center justify-between p-4 bg-card border border-border rounded-2xl hover:border-primary transition-colors active:scale-[0.99]"
          >
            <span className="font-medium text-foreground">{cat.name}</span>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-primary">{cat.percentage}%</span>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </div>
          </button>
        ))}
        
        <div className="mt-6 p-4 bg-primary/10 rounded-2xl border border-primary/20">
          <p className="text-sm text-primary text-center">총 합계: <span className="font-bold">100%</span></p>
        </div>
      </div>

      <BottomCTA onClick={onNext}>
        상세 금액 수정하기
      </BottomCTA>
    </div>
  );
}
