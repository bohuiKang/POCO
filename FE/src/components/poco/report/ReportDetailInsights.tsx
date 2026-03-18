import type { ReportInsight } from "@/services/reportService";

interface ReportDetailInsightsProps {
  insights: ReportInsight[];
}

export default function ReportDetailInsights({ insights }: ReportDetailInsightsProps) {
  if (!insights || insights.length === 0) return null;

  return (
    <div className="space-y-3 mb-6">
      {insights.map((insight, i) => (
        <div 
          key={i}
          className={`p-4 rounded-2xl ${
            insight.type === 'warning' ? 'bg-destructive/10' : 'bg-primary/10'
          }`}
        >
          <p className={`font-semibold ${
            insight.type === 'warning' ? 'text-destructive' : 'text-primary'
          }`}>
            {insight.title}
          </p>
          <p className="text-sm text-foreground/80 mt-1 whitespace-pre-line">{insight.desc}</p>
        </div>
      ))}
    </div>
  );
}
