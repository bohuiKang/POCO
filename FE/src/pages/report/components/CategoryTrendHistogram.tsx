import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export interface TrendData {
  monthLabel: string; // e.g., "1월", "2월", "3월"
  amount: number;
}

interface CategoryTrendHistogramProps {
  categoryName: string;
  trendData: TrendData[];
}

export default function CategoryTrendHistogram({ categoryName, trendData }: CategoryTrendHistogramProps) {
  if (!trendData || trendData.length === 0) return null;

  return (
    <div className="mx-6 mb-12 animate-in fade-in slide-in-from-top-4">
      <div className="bg-secondary/30 rounded-2xl p-5 border border-primary/10">
        <h3 className="text-sm font-bold text-foreground mb-4">
          <span className="text-primary">{categoryName}</span> 최근 3개월 소비 추세
        </h3>
        
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="monthLabel" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fontWeight: 700, fill: "hsl(var(--muted-foreground))" }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tickFormatter={(value) => `${value / 10000}만`}
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip 
                cursor={{ fill: "hsl(var(--muted) / 0.5)", radius: 8 }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={(value: number) => [`${value.toLocaleString()}원`, "지출액"]}
              />
              <Bar 
                dataKey="amount" 
                fill="hsl(var(--primary))" 
                radius={[6, 6, 6, 6]} 
                barSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
