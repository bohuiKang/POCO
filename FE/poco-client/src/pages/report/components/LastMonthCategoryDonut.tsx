import { useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import type { CategorySpending } from "@/services/reportService";

interface LastMonthCategoryDonutProps {
  month?: number;
  categories: CategorySpending[];
}

const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#f43f5e", "#0ea5e9", "#64748b"];

export default function LastMonthCategoryDonut({ month, categories }: LastMonthCategoryDonutProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  
  const totalSpent = categories.reduce((sum, c) => sum + c.amount, 0);
  const displayMonth = month || new Date().getMonth() + 1;

  const onPieEnter = (_: any, index: number) => setActiveIndex(index);
  const onPieLeave = () => setActiveIndex(null);

  // 현재 표시할 라벨, 금액, 색상 결정
  const activeCategory = activeIndex !== null ? categories[activeIndex] : null;
  const centralLabel = activeCategory ? activeCategory.categoryName : "총 지출";
  const centralAmount = activeCategory ? activeCategory.amount : totalSpent;
  const centralColor = activeCategory ? activeCategory.color || COLORS[activeIndex! % COLORS.length] : "inherit";

  return (
    <div className="mx-6 mb-4">
      <h2 className="text-lg font-bold text-foreground mb-2">
        {displayMonth}월, 어디에 가장 많이 썼나요?
      </h2>

      {categories.length === 0 ? (
        <div className="h-48 flex items-center justify-center bg-white rounded-2xl border border-slate-100">
          <p className="text-muted-foreground text-sm font-medium">지출 내역이 없어요</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 p-5">
          <div className="h-56 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={3}
                  dataKey="amount"
                  stroke="none"
                  startAngle={90}
                  endAngle={-270}
                  onMouseEnter={onPieEnter}
                  onMouseLeave={onPieLeave}
                  style={{ cursor: 'pointer' }}
                >
                  {categories.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color || COLORS[index % COLORS.length]}
                      style={{
                        outline: 'none',
                        transition: 'all 0.3s ease',
                        opacity: activeIndex === null || activeIndex === index ? 1 : 0.6
                      }}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[11px] font-semibold text-muted-foreground mb-0.5 transition-all duration-300">
                {centralLabel}
              </span>
              <span 
                className="text-xl font-black text-foreground transition-all duration-300"
                style={{ color: activeIndex !== null ? centralColor : undefined }}
              >
                {centralAmount.toLocaleString()}원
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4">
            {categories.map((cat, i) => (
              <div key={cat.categoryId} className="flex items-center gap-1.5 outline-none">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: cat.color || COLORS[i % COLORS.length] }}
                />
                <span className="text-xs font-semibold text-foreground">{cat.categoryName}</span>
                <span className="text-xs text-muted-foreground">{cat.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
