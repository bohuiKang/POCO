import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import type { CategorySpending } from "@/services/reportService";

interface LastMonthCategoryDonutProps {
  month?: number;
  categories: CategorySpending[];
}

const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#f43f5e", "#0ea5e9", "#64748b"];

export default function LastMonthCategoryDonut({ month, categories }: LastMonthCategoryDonutProps) {
  const totalSpent = categories.reduce((sum, c) => sum + c.amount, 0);
  const displayMonth = month || new Date().getMonth() + 1;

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
                >
                  {categories.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color || COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) => `${(Number(value) || 0).toLocaleString()}원`}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[11px] font-semibold text-muted-foreground mb-0.5">총 지출</span>
              <span className="text-xl font-black text-foreground">{totalSpent.toLocaleString()}원</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4">
            {categories.map((cat, i) => (
              <div key={cat.categoryId} className="flex items-center gap-1.5">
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
