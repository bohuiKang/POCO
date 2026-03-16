import type { ReportInsight } from '../types/report.types';

export const ReportDetailInsights = ({ insights }: { insights: ReportInsight[] }) => {
  return (
    <div className="space-y-3 mb-4">
      {insights.map((insight, i) => (
        <div 
          key={i}
          className={`p-4 rounded-2xl ${
            insight.type === 'warning' ? 'bg-[var(--toss-pink-light)]' : 'bg-[var(--toss-green-light)]'
          }`}
        >
          <p className={`font-semibold ${
            insight.type === 'warning' ? 'text-[var(--toss-pink)]' : 'text-[var(--toss-green)]'
          }`}>
            {insight.title}
          </p>
          <p className="text-sm text-[var(--toss-gray-600)] mt-1">{insight.desc}</p>
        </div>
      ))}
    </div>
  );
};
