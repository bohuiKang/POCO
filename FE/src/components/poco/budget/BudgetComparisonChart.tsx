import BottomCTA from "@/components/common/BottomCTA";
import SectionTitle from "@/components/common/SectionTitle";

interface BudgetComparisonChartProps {
  onComplete: () => void;
}

export default function BudgetComparisonChart({ onComplete }: BudgetComparisonChartProps) {
  const comparisons = [
    { name: '식비', mine: 28, avg: 25, diff: '+3%' },
    { name: '생활비', mine: 24, avg: 26, diff: '-2%' },
    { name: '여가', mine: 19, avg: 15, diff: '+4%', highlight: true },
    { name: '비상금', mine: 14, avg: 18, diff: '-4%', warning: true },
    { name: '저축', mine: 15, avg: 16, diff: '-1%' },
  ];

  return (
    <div className="flex flex-col h-full pt-10">
      <SectionTitle 
        title="또래와 비교해봤어요" 
        subtitle="나의 예산 vs 20대 평균" 
      />

      <div className="bg-card border border-border rounded-3xl p-6 shadow-sm mb-auto">
        <div className="space-y-6">
          {comparisons.map((comp, i) => (
            <div key={i}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">{comp.name}</span>
                <span 
                  className={`text-sm font-bold ${
                    comp.highlight ? 'text-destructive' : comp.warning ? 'text-orange-500' : 'text-primary'
                  }`}
                >
                  {comp.diff}
                </span>
              </div>
              <div className="flex gap-2 h-3 transition-all">
                <div 
                  className={`rounded-full ${
                    comp.highlight ? 'bg-destructive' : comp.warning ? 'bg-orange-500' : 'bg-primary'
                  }`} 
                  style={{ width: `${comp.mine * 2}%` }} 
                />
                <div 
                  className="rounded-full bg-secondary" 
                  style={{ width: `${comp.avg * 2}%` }} 
                />
              </div>
              <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                <span>나 {comp.mine}%</span>
                <span>평균 {comp.avg}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="my-4 p-4 bg-destructive/10 rounded-2xl border border-destructive/20">
        <p className="text-sm text-destructive font-medium text-center">여가비가 평균보다 높아요. 조금 줄여볼까요?</p>
      </div>

      <BottomCTA onClick={onComplete}>
        홈으로 가기
      </BottomCTA>
    </div>
  );
}
