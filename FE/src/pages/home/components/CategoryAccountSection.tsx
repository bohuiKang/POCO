import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import type { BudgetCategory } from "@/services/budgetService";
import { useAccountStore } from "@/store/useAccountStore";

interface CategoryAccountSectionProps {
  budgets: BudgetCategory[];
}

export default function CategoryAccountSection({ budgets }: CategoryAccountSectionProps) {
  const navigate = useNavigate();
  const { spentMap } = useAccountStore();

  if (!budgets || budgets.length === 0) return null;

  return (
    <div>
      <h2 className="text-lg font-bold tracking-tight text-foreground mb-4">내 예산</h2>
      <div className="grid grid-cols-2 gap-4 mb-6">
        {budgets.map((chip, i) => {
          const textColor = chip.color === 'bg-card' ? 'text-primary' : 'text-foreground';
          
          const totalAmount = chip.amount;
          const spentAmount = spentMap[chip.name] || 0;
          const remainingAmount = Math.max(totalAmount - spentAmount, 0);
          const remainingRatio = totalAmount > 0 ? remainingAmount / totalAmount : 0;
          
          let trafficLightColor = "bg-primary";
          if (remainingRatio >= 0.7) {
            trafficLightColor = "bg-green-500";
          } else if (remainingRatio >= 0.3) {
            trafficLightColor = "bg-yellow-500";
          } else {
            trafficLightColor = "bg-red-500 text-white";
          }

          // Spent progress percentage for the bar
          const progress = totalAmount > 0 ? Math.min((spentAmount / totalAmount) * 100, 100) : 0;
          
          return (
            <button
              key={i}
              onClick={() => navigate(PATHS.TRANSACTION)}
              className="card-vitality bg-card p-5 text-left transition-transform active:scale-[0.98] w-full"
            >
              <p className={`typo-label ${textColor} mb-2`}>{chip.name}</p>
              <div className="flex items-end justify-between mb-1">
                <p className="text-xl font-bold tracking-tight text-foreground">
                  {remainingAmount.toLocaleString()}원
                </p>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-sm ${trafficLightColor}`}>
                  {Math.floor(remainingRatio * 100)}%
                </span>
              </div>
              
              <div className="mt-2 h-1.5 bg-secondary/30 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${trafficLightColor} transition-all duration-500 rounded-full`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2 font-medium">
                지출 {spentAmount.toLocaleString()}원
              </p>
            </button>
          )
        })}
      </div>
    </div>
  );
}
