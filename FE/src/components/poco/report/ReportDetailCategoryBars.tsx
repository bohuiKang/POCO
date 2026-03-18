import type { ReportCategoryExpenseDetail } from "@/services/reportService";

interface ReportDetailCategoryBarsProps {
  categories: ReportCategoryExpenseDetail[];
}

export default function ReportDetailCategoryBars({ categories }: ReportDetailCategoryBarsProps) {
  return (
    <div className="bg-card border border-border rounded-3xl p-6 mb-6">
      <p className="text-sm font-semibold text-foreground mb-4">카테고리별 소비</p>
      <div className="space-y-4">
        {categories.map((cat, i) => (
          <div key={i}>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">{cat.name}</span>
              <span className="font-medium text-foreground">{(cat.spent / 1000).toLocaleString()}천원</span>
            </div>
            <div className="h-2.5 bg-secondary rounded-full overflow-hidden">
              <div 
                // 100%를 초과할 경우를 대비하여 빨간색으로 경고 처리 가능 (기본 primary)
                className={`h-full rounded-full transition-all duration-1000 ${cat.percentage > 100 ? 'bg-destructive' : 'bg-primary'}`}
                style={{ width: `${Math.min(cat.percentage, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
