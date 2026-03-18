import BottomCTA from "@/components/common/BottomCTA";
import BudgetAdjustmentReasonCard from "@/components/poco/report/BudgetAdjustmentReasonCard";
import type { BudgetAdjustmentReason } from "@/services/reportService";

interface BudgetAdjustmentReasonStepProps {
  reasons: BudgetAdjustmentReason[];
  onNavigateAdjusted: () => void;
}

export default function BudgetAdjustmentReasonStep({
  reasons,
  onNavigateAdjusted,
}: BudgetAdjustmentReasonStepProps) {
  return (
    <div className="flex-1 flex flex-col h-full px-6 pt-10 pb-6">
      <div className="flex-1 mb-6">
        <h1 className="text-xl font-bold text-foreground mb-2">
          예산 조정 이유
        </h1>
        <p className="text-muted-foreground mb-8">
          왜 이렇게 바꾸면 좋을지 설명해드릴게요
        </p>

        <div>
          {reasons.map((item, i) => (
            <BudgetAdjustmentReasonCard key={i} reason={item} />
          ))}
        </div>
      </div>

      <BottomCTA onClick={onNavigateAdjusted}>
        이 예산으로 설정하기
      </BottomCTA>
    </div>
  );
}
