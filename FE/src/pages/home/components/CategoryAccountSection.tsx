import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import type { BudgetCategory } from "@/services/budgetService";

interface CategoryAccountSectionProps {
  budgets: BudgetCategory[];
}

export default function CategoryAccountSection({ budgets }: CategoryAccountSectionProps) {
  const navigate = useNavigate();

  const getStatusInfo = (status: BudgetCategory['status']) => {
    switch (status) {
      case 'NORMAL':
        return { hex: '#4caf50', label: 'NORMAL', text: 'text-white' };
      case 'CAUTION':
        return { hex: '#ffb74d', label: 'CAUTION', text: 'text-black' };
      case 'DANGER':
        return { hex: '#ef5350', label: 'DANGER', text: 'text-white' };
      default:
        return { hex: '#4caf50', label: 'NORMAL', text: 'text-white' };
    }
  };

  if (!budgets || budgets.length === 0) return null;

  return (
    <div>
      <h2 className="text-lg font-bold tracking-tight text-foreground mb-4">카테고리 통장</h2>
      <div className="grid grid-cols-2 gap-3 mb-6">
        {budgets.map((item, i) => {
          const { hex, text } = getStatusInfo(item.status);
          const isDarkText = text === 'text-black';

          return (
            <div
              key={i}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`${PATHS.TRANSACTION.replace(':accountId?', item.name)}`)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate(`${PATHS.TRANSACTION.replace(':accountId?', item.name)}`); }}
              className={`relative overflow-hidden rounded-2xl border border-transparent shadow-sm p-4 transition-all hover:shadow-md active:scale-[0.98] cursor-pointer ${text}`}
              style={{ backgroundColor: hex }}
            >
              <div className="flex flex-col mb-4">
                <h3 className={`text-sm font-bold truncate mb-1 ${isDarkText ? 'text-black' : 'text-white'}`}>{item.name}</h3>
                <p className={`text-[10px] truncate ${isDarkText ? 'text-black/60' : 'text-white/70'}`}>
                  {item.bankName} {item.accountNumber}
                </p>
              </div>

              <div className="flex flex-col">
                <p className={`text-[10px] mb-0.5 ${isDarkText ? 'text-black/60' : 'text-white/70'}`}>실제 잔액</p>
                <p className={`text-lg font-bold ${isDarkText ? 'text-black' : 'text-white'}`}>
                  {item.currentBalance.toLocaleString()}원
                </p>
                <p className={`text-[10px] mt-1 ${isDarkText ? 'text-black/60' : 'text-white/70'}`}>
                  예산: {item.amount.toLocaleString()}원
                </p>
              </div>

              {/* Status indicator bar for visual flair */}
              <div className={`absolute bottom-0 left-0 h-1.5 w-full overflow-hidden ${isDarkText ? 'bg-black/10' : 'bg-white/10'}`}>
                <div 
                  className={`h-full transition-all duration-1000 ${isDarkText ? 'bg-black' : 'bg-white'}`} 
                  style={{ width: `${Math.min((item.currentBalance / item.amount) * 100, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
