import type { ReportCategoryExpenseDetail } from '../types/report.types';

export const ReportDetailCategoryBars = ({ categories }: { categories: ReportCategoryExpenseDetail[] }) => {
  return (
    <div className="bg-white border border-[var(--toss-gray-200)] rounded-3xl p-6 mb-4">
      <p className="text-sm font-semibold text-[var(--toss-gray-800)] mb-4">카테고리별 소비</p>
      <div className="space-y-3">
        {categories.map((cat, i) => (
          <div key={i}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-[var(--toss-gray-600)]">{cat.name}</span>
              <span className="text-[var(--toss-gray-800)]">{(cat.spent / 1000).toLocaleString()}천원</span>
            </div>
            <div className="h-2 bg-[var(--toss-gray-100)] rounded-full overflow-hidden">
              <div 
                className="h-full bg-[var(--toss-blue)] rounded-full"
                style={{ width: `${cat.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
