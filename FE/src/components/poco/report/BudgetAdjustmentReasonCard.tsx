import type { BudgetAdjustmentReason } from "@/services/reportService";

interface BudgetAdjustmentReasonCardProps {
  reason: BudgetAdjustmentReason;
}

export default function BudgetAdjustmentReasonCard({ reason }: BudgetAdjustmentReasonCardProps) {
  const isIncreased = reason.to > reason.from;
  const percentageChange = (((reason.to - reason.from) / reason.from) * 100).toFixed(0);

  return (
    <div className="bg-card border border-border rounded-2xl p-5 mb-4 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className={`w-3 h-3 rounded-full ${reason.color.includes('bg-') ? reason.color : `bg-[${reason.color}]`}`} />
        <span className="font-semibold text-foreground text-base">{reason.category}</span>
      </div>
      
      <div className="flex items-center gap-3 mb-4">
        <span className="text-muted-foreground line-through decoration-muted-foreground/50">{reason.from.toLocaleString()}원</span>
        <span className="text-muted-foreground">→</span>
        <span className="font-bold text-primary">{reason.to.toLocaleString()}원</span>
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
          isIncreased 
            ? 'bg-primary/10 text-primary' 
            : 'bg-destructive/10 text-destructive'
        }`}>
          {isIncreased ? '+' : ''}{percentageChange}%
        </span>
      </div>
      
      <p className="text-sm text-card-foreground leading-relaxed bg-secondary/50 p-3 rounded-xl">
        {reason.reason}
      </p>
    </div>
  );
}
