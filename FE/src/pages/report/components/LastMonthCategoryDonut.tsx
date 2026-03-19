import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export interface CategoryData {
  id: string;
  name: string;
  amount: number;
  percentage: number;
  color: string;
}

interface LastMonthCategoryDonutProps {
  categories: CategoryData[];
}

export default function LastMonthCategoryDonut({ categories }: LastMonthCategoryDonutProps) {
  // Use recharts directly with Tailwind colors mapped
  // E.g 'bg-primary' -> '#var(--primary)', but we can just pass literal hex if possible or rely on simple custom palette
  const getColor = (colorStr: string, index: number) => {
    // In real app, you might parse this from Tailwind configs. For now fallback to a palette.
    const palette = ['#10b981', '#0ea5e9', '#f59e0b', '#f43f5e', '#a855f7', '#64748b'];
    return palette[index % palette.length];
  };

  return (
    <div className="mx-6 mb-8">
      <h2 className="text-lg font-bold text-foreground mb-4">지난달 어디에 썼을까요?</h2>
      
      {categories.length === 0 ? (
        <div className="h-48 flex items-center justify-center bg-secondary rounded-2xl">
          <p className="text-muted-foreground text-sm font-medium">지난달 지출 내역이 없어요</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="h-56 relative bg-background rounded-2xl border flex items-center justify-center p-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="amount"
                  stroke="none"
                >
                  {categories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getColor(entry.color, index)} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => `${value.toLocaleString()}원`}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xs font-bold text-muted-foreground">지난달 1위</span>
              <span className="text-base font-black text-foreground">{categories[0]?.name}</span>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((cat, i) => (
              <div key={cat.id} className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary rounded-full">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getColor(cat.color, i) }} />
                <span className="text-xs font-bold text-foreground">{cat.name}</span>
                <span className="text-xs text-muted-foreground ml-0.5">{cat.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
