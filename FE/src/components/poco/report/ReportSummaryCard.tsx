import type { CategoryExpense } from "@/services/reportService";

// 간단한 도넛 차트를 자체 구현합니다.
interface DonutChartProps {
  data: { percentage: number; colorVar: string }[];
  centerTitle: string;
  centerSubtitle: string;
}

function SimpleDonutChart({ data, centerTitle, centerSubtitle }: DonutChartProps) {
  let cumulativePercent = 0;

  return (
    <div className="relative w-40 h-40">
      <svg className="w-full h-full transform -rotate-90">
        <circle cx="80" cy="80" r="65" fill="none" className="stroke-secondary" strokeWidth="20" />
        {data.map((item, i) => {
          const strokeDasharray = `${item.percentage * 4.08} ${100 * 4.08}`; // 2 * PI * 65 = ~408.4
          const strokeDashoffset = -(cumulativePercent * 4.08);
          cumulativePercent += item.percentage;
          
          // Tailwind 색상 클래스에서 일반적인 hex 혹은 var() 변수로 변환은 어렵기 때문에, 여기서는 style 대신 className을 활용해 우회합니다.
          // 목업에 있던 colorClass 구조 상 직접 style에 적용하기 어려우므로, SVG stroke-current와 text color를 혼합합니다.
          const colorName = item.colorVar.replace('bg-', 'text-');
          const isVarColor = item.colorVar.includes('var(');
          
          return (
            <circle
              key={i}
              cx="80" cy="80" r="65"
              fill="none"
              stroke={isVarColor ? item.colorVar : 'currentColor'}
              className={!isVarColor ? colorName : ''}
              strokeWidth="20"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              style={{ transition: 'all 1s ease' }}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-xs text-muted-foreground">{centerTitle}</p>
        <p className="text-sm font-bold text-foreground">{centerSubtitle}</p>
      </div>
    </div>
  );
}

interface ReportSummaryCardProps {
  period: "weekly" | "monthly";
  categories: CategoryExpense[];
  totalAmount: number;
}

export default function ReportSummaryCard({ period, categories, totalAmount }: ReportSummaryCardProps) {
  const periodText = period === "weekly" ? "이번 주" : "이번 달";

  const chartData = categories.map((cat) => {
    // bg-[var(--toss-blue)] 형태나 bg-primary 형태 처리
    const colorMatch = cat.colorClass.match(/bg-\[(.*?)\]/);
    return {
      percentage: cat.percentage,
      colorVar: colorMatch ? colorMatch[1] : cat.colorClass,
    };
  });

  return (
    <div className="bg-card border border-border rounded-3xl p-6 mb-4">
      <div className="flex justify-center mb-6">
        <SimpleDonutChart 
          data={chartData} 
          centerTitle={periodText} 
          centerSubtitle={`${totalAmount.toLocaleString()}원`} 
        />
      </div>

      <div className="space-y-3">
        {categories.map((cat, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${cat.colorClass}`} />
              <span className="text-sm text-card-foreground">{cat.name}</span>
            </div>
            <span className="font-semibold text-foreground">
              {cat.amount.toLocaleString()}원
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
