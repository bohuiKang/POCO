import BottomCTA from "@/components/common/BottomCTA";
import SectionTitle from "@/components/common/SectionTitle";

export interface BudgetCategory {
  name: string;
  amount: number;
  percentage: number;
  color: string;
}

interface BudgetRecommendationCardProps {
  categories: BudgetCategory[];
  onNext: () => void;
}

export default function BudgetRecommendationCard({ categories, onNext }: BudgetRecommendationCardProps) {
  return (
    <div className="flex flex-col h-full pt-10">
      <SectionTitle 
        title={<>20대 평균 데이터 기반<br />추천 예산이에요</>} 
        subtitle="비슷한 소득 수준의 또래 데이터를 분석했어요" 
      />

      <div className="bg-card border border-border rounded-3xl p-6 shadow-sm mb-auto">
        <div className="mb-6">
          <div className="flex h-4 rounded-full overflow-hidden">
            {categories.map((cat, i) => (
              <div key={i} className={`${cat.color} h-full`} style={{ width: `${cat.percentage}%` }} />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          {categories.map((cat, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${cat.color}`} />
                <span className="text-foreground font-medium">{cat.name}</span>
              </div>
              <div className="text-right">
                <span className="font-semibold text-foreground">{cat.amount.toLocaleString()}원</span>
                <span className="text-sm text-muted-foreground ml-2">{cat.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <BottomCTA onClick={onNext}>
        이 예산으로 시작하기
      </BottomCTA>
    </div>
  );
}
