import { Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LabelList, Line, ComposedChart } from "recharts";
import type { HistoricalTrend } from "@/services/reportService";

interface CategoryTrendHistogramProps {
  userName?: string;
  categoryName: string;
  trendData: HistoricalTrend[];
}

export default function CategoryTrendHistogram({ userName, categoryName, trendData }: CategoryTrendHistogramProps) {
  if (!trendData || trendData.length === 0) return null;

  const displayName = userName || "회원";

  // 추세 판단
  const first = trendData[0]?.amount || 0;
  const last = trendData[trendData.length - 1]?.amount || 0;
  const trendText = last < first ? "줄고 있어요!" : last > first ? "늘고 있어요!" : "유지 중이에요!";

  const chartData = trendData.map((t) => ({
    ...t,
    displayLabel: `${(t.amount / 10000).toFixed(1)}만`,
  }));

  return (
    <div className="mx-6 mb-4 animate-in fade-in slide-in-from-top-4">
      <div className="bg-white rounded-2xl p-5 border border-slate-100 outline-none focus:outline-none">
        <h3 className="text-base font-bold text-foreground mb-2">
          {displayName}님, {categoryName} 지출이 {trendText}
        </h3>

        <div className="h-52 w-full outline-none [&_*]:outline-none [&_svg]:outline-none" style={{ outline: 'none' }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 24, right: 10, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="monthLabel"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fontWeight: 600, fill: "#94a3b8" }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${(v / 10000).toFixed(1)}만`}
                tick={{ fontSize: 10, fill: "#94a3b8" }}
              />
                <Tooltip
                  cursor={{ fill: "rgba(99,102,241,0.06)" } as any}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                  formatter={(value: any) => [`${(Number(value) || 0).toLocaleString()}원`, "지출액"]}
                />

              {/* 막대 */}
              <Bar dataKey="amount" fill="hsl(223 75% 64%)" radius={[6, 6, 6, 6]} barSize={36}>
                <LabelList
                  dataKey="displayLabel"
                  position="top"
                  style={{ fontSize: 11, fontWeight: 700, fill: "#475569" }}
                  offset={6}
                />
              </Bar>

              {/* 추세선 */}
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="6 3"
                dot={{ r: 4, fill: "#f59e0b", stroke: "#fff", strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
