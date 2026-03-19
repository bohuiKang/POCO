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
              className={`relative overflow-hidden rounded-2xl border border-transparent shadow-sm p-4 transition-all hover:shadow-md ${text}`}
              style={{ backgroundColor: hex }}
            >
              <div className="flex flex-col mb-3">
                <h3 className={`text-sm font-bold truncate ${isDarkText ? 'text-black' : 'text-white'}`}>{item.name}</h3>
                <p className={`text-[10px] truncate ${isDarkText ? 'text-black/60' : 'text-white/70'}`}>
                  {item.bankName} {item.accountNumber}
                </p>
              </div>

              <div className="flex flex-col mb-4">
                <div className="mb-2">
                  <p className={`text-[10px] mb-0.5 ${isDarkText ? 'text-black/60' : 'text-white/70'}`}>실제 잔액</p>
                  <p className={`text-lg font-bold ${isDarkText ? 'text-black' : 'text-white'}`}>
                    {item.currentBalance.toLocaleString()}원
                  </p>
                </div>
                <div>
                  <p className={`text-[10px] mb-0.5 ${isDarkText ? 'text-black/60' : 'text-white/70'}`}>예산: {item.amount.toLocaleString()}원</p>
                </div>
              </div>

              <div className="flex flex-col gap-2 relative z-10">
                <button
                  onClick={() => navigate(PATHS.TRANSACTION)}
                  className={`py-2 transition-colors rounded-lg text-[10px] font-bold ${isDarkText ? 'bg-black/10 hover:bg-black/20 text-black' : 'bg-white/20 hover:bg-white/30 text-white'}`}
                >
                  내역보기
                </button>
                <button
                  onClick={() => navigate(PATHS.TRANSACTION)}
                  className={`py-2 transition-colors rounded-lg text-[10px] font-bold ${isDarkText ? 'bg-black text-white hover:bg-black/80' : 'bg-white text-black hover:bg-white/90'}`}
                >
                  이체
                </button>
              </div>

              {/* Status indicator bar for visual flair */}
              <div className={`absolute bottom-0 left-0 h-1 w-full overflow-hidden ${isDarkText ? 'bg-black/10' : 'bg-white/10'}`}>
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
