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
      <h2 className="text-lg font-bold text-foreground mb-2">이번달 주요 소비 항목</h2>

      <div className="flex flex-col">
        {top3.map((cat, index) => (
          <button
            key={cat.categoryId}
            onClick={() => onSelectCategory(cat.categoryId)}
            className={`group relative flex items-center px-4 py-3.5 rounded-2xl transition-colors outline-none focus:outline-none active:scale-[0.98] ${
              selectedCategoryId === cat.categoryId
                ? "bg-primary/5"
                : "hover:bg-slate-50"
            }`}
          >
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-black mr-3 transition-colors ${
              selectedCategoryId === cat.categoryId
                ? "border-2 border-primary text-primary"
                : "border border-foreground/25 text-foreground/60"
            }`}>
              {index + 1}
            </div>

            <div className="flex-1 flex flex-col items-start gap-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-foreground">{cat.categoryName}</span>
                <span className={`text-xs font-bold px-1.5 py-0.5 rounded transition-colors ${
                  selectedCategoryId === cat.categoryId
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground bg-slate-100"
                }`}>
                  {cat.percentage}%
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base">{cat.amount.toLocaleString()}원</span>
              <ChevronRight
                className={`w-5 h-5 transition-all ${
                  selectedCategoryId === cat.categoryId
                    ? "rotate-90 text-primary"
                    : "text-muted-foreground/50 group-hover:text-primary"
                }`}
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}