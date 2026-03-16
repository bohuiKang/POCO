import { DonutChart } from '@/shared/components/ui/DonutChart';
import type { CategoryExpense } from '../types/report.types';

interface ReportSummaryProps {
  period: 'weekly' | 'monthly';
  categories: CategoryExpense[];
  totalAmount: number;
}

export const ReportSummary = ({ period, categories, totalAmount }: ReportSummaryProps) => {
  const periodText = period === 'weekly' ? '이번 주' : '이번 달';

  const chartData = categories.map(cat => {
    const colorMatch = cat.colorClass.match(/bg-\[(.*?)\]/);
    return {
      percentage: cat.percentage,
      colorVar: colorMatch ? colorMatch[1] : 'var(--toss-gray-400)',
    };
  });

  return (
    <div className="bg-white border border-[var(--toss-gray-200)] rounded-3xl p-6 mb-4">
      <div className="flex justify-center mb-6">
        <DonutChart 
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
              <span className="text-sm text-[var(--toss-gray-700)]">{cat.name}</span>
            </div>
            <span className="font-semibold text-[var(--toss-gray-900)]">
              {cat.amount.toLocaleString()}원
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
