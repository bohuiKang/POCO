import { ChevronRight } from "lucide-react";
import type { CategorySpending } from "@/services/reportService";

interface TopCategoryListProps {
  categories: CategorySpending[];
  selectedCategoryId: string | null;
  onSelectCategory: (id: string) => void;
}

export default function TopCategoryList({ categories, selectedCategoryId, onSelectCategory }: TopCategoryListProps) {
  const top3 = [...categories].sort((a, b) => b.amount - a.amount).slice(0, 3);
  
  if (top3.length === 0) return null;

  return (
    <div className="mx-6 mb-4">
      <h2 className="text-lg font-bold text-foreground mb-4">이번달 주로 소비한 항목 탑3</h2>
      
      <div className="flex flex-col gap-3">
        {top3.map((cat, index) => (
          <button
            key={cat.categoryId}
            onClick={() => onSelectCategory(cat.categoryId)}
            className={`flex items-center p-4 rounded-2xl border transition-all active:scale-[0.98] ${
              selectedCategoryId === cat.categoryId 
                ? 'bg-primary/5 border-primary shadow-sm' 
                : 'bg-background hover:bg-secondary/50 border-transparent hover:border-border/50'
            }`}
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-secondary text-sm font-black mr-3">
              {index + 1}
            </div>
            
            <div className="flex-1 flex flex-col items-start gap-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-foreground">{cat.categoryName}</span>
                <span className="text-xs font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                  {cat.percentage}%
                </span>
              </div>
              <span className="text-xs font-medium text-muted-foreground">지난달보다 20% 늘었어요</span>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="font-bold text-base">{cat.amount.toLocaleString()}원</span>
              <ChevronRight className={`w-5 h-5 transition-transform ${selectedCategoryId === cat.categoryId ? 'rotate-90 text-primary' : 'text-muted-foreground'}`} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
