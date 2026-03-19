import BottomCTA from "@/components/common/BottomCTA";
import type { AdjustedBudget } from "@/services/reportService";

interface AdjustedBudgetStepProps {
  budgets: AdjustedBudget[];
  onNavigateHome: () => void;
}

export default function AdjustedBudgetStep({
  budgets,
  onNavigateHome,
}: AdjustedBudgetStepProps) {
  return (
    <div className="flex-1 flex flex-col h-full px-6 pt-10 pb-6">
      <div className="flex-1 mb-6">
        <h1 className="text-xl font-bold text-foreground mb-2 leading-tight">
          다음 달 예산이<br />설정되었어요
        </h1>
        <p className="text-muted-foreground mb-8">
          변경된 항목을 확인해보세요
        </p>

        <div className="space-y-3">
          {budgets.map((budget, i) => (
            <div
              key={i}
              className={`flex items-center justify-between p-4 rounded-2xl ${
                budget.changed 
                  ? 'bg-primary/10 border border-primary/20' 
                  : 'bg-card border border-border mt-2 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${budget.color.includes('bg-') ? budget.color : `bg-[${budget.color}]`}`} />
                <div>
                  <p className="font-medium text-foreground text-sm">{budget.name}</p>
                  <p className="text-xs text-muted-foreground">{budget.percentage}%</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-foreground">
                  {budget.amount.toLocaleString()}원
                </span>
                {budget.changed && (
                  <span className="text-xs font-medium text-primary bg-background/50 px-2 py-0.5 rounded-md">변경됨</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 p-4 bg-secondary/50 rounded-2xl border border-secondary text-center shadow-sm">
          <p className="text-sm text-foreground">
            총 예산 <span className="font-bold text-primary text-base ml-1">2,100,000원</span>이 설정되었어요
          </p>
        </div>
      </div>

      <BottomCTA onClick={onNavigateHome}>
        홈으로 가기
      </BottomCTA>
    </div>
  );
}
