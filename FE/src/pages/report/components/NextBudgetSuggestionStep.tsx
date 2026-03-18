import { ArrowUp, ArrowDown } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import type { BudgetSuggestion } from "@/services/reportService";

interface NextBudgetSuggestionStepProps {
  suggestions: BudgetSuggestion[];
  onNavigateReason: () => void;
}

export default function NextBudgetSuggestionStep({
  suggestions,
  onNavigateReason,
}: NextBudgetSuggestionStepProps) {
  return (
    <div className="flex-1 flex flex-col h-full px-6 pt-10 pb-6">
      <div className="flex-1 mb-6">
        <h1 className="text-xl font-bold text-foreground mb-2 whitespace-pre-line">
          {"다음 달 추천 예산"}
        </h1>
        <p className="text-muted-foreground mb-8">
          이번 달 소비 패턴을 분석해 제안해요
        </p>

        <div className="bg-card border border-border rounded-3xl p-6 shadow-sm">
          {/* 간이 예산 비율 바 */}
          <div className="mb-8">
            <div className="flex h-4 rounded-full overflow-hidden">
              <div className="bg-primary h-full transition-all" style={{ width: '26%' }} />
              <div className="bg-green-500 h-full transition-all" style={{ width: '24%' }} />
              <div className="bg-yellow-500 h-full transition-all" style={{ width: '17%' }} />
              <div className="bg-muted-foreground h-full transition-all" style={{ width: '17%' }} />
              <div className="bg-destructive h-full transition-all" style={{ width: '16%' }} />
            </div>
          </div>

          <div className="space-y-4">
            {suggestions.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-muted-foreground text-sm">{item.name}</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground text-sm">
                    {item.suggested.toLocaleString()}원
                  </span>
                  {item.change !== 0 ? (
                    <span className={`text-xs flex items-center gap-0.5 font-medium ${
                      item.change > 0 ? 'text-destructive' : 'text-primary'
                    }`}>
                      {item.change > 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                      {Math.abs(item.change)}%
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground font-medium w-8 text-right">-</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <BottomCTA onClick={onNavigateReason}>
        왜 이렇게 추천하나요?
      </BottomCTA>
    </div>
  );
}
