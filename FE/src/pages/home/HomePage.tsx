import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { Bell, CreditCard } from "lucide-react";

export default function HomePage() {
  const navigate = useNavigate();

  const budgetChips = [
    { name: '식비', amount: 450000, total: 600000, color: 'bg-primary/10', textColor: 'text-primary' },
    { name: '생활비', amount: 320000, total: 500000, color: 'bg-green-500/10', textColor: 'text-green-600' },
    { name: '여가', amount: 180000, total: 400000, color: 'bg-yellow-500/10', textColor: 'text-yellow-600' },
    { name: '비상금', amount: 300000, total: 300000, color: 'bg-secondary', textColor: 'text-muted-foreground' },
  ];

  return (
    <div className="flex flex-col h-full gap-6">
      {/* Main Account Card */}
      <div className="bg-primary rounded-3xl p-6 text-primary-foreground shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
        <p className="text-sm opacity-80 mb-1 relative z-10">KB국민 주거래통장</p>
        <p className="text-3xl font-bold mb-4 relative z-10">1,250,000원</p>
        <div className="flex gap-3 relative z-10">
          <button onClick={() => navigate(`${PATHS.TRANSACTION}/kb-1`)} className="flex-1 py-2 bg-white/20 hover:bg-white/30 transition-colors rounded-xl text-sm font-medium">
            거래내역
          </button>
          <button className="flex-1 py-2 bg-white/20 hover:bg-white/30 transition-colors rounded-xl text-sm font-medium">
            이체하기
          </button>
        </div>
      </div>

      {/* Budget Chips */}
      <div>
        <h2 className="text-lg font-bold text-foreground mb-4">내 예산</h2>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {budgetChips.map((chip, i) => (
            <button
              key={i}
              onClick={() => navigate(`${PATHS.TRANSACTION}/budget-${i}`)}
              className={`${chip.color} rounded-2xl p-4 text-left transition-transform active:scale-95`}
            >
              <p className={`text-sm font-medium ${chip.textColor} mb-1`}>{chip.name}</p>
              <p className="text-lg font-bold text-foreground">
                {chip.amount.toLocaleString()}원
              </p>
              <div className="mt-2 h-1.5 bg-background rounded-full overflow-hidden">
                <div 
                  className={`h-full ${chip.textColor.replace('text-', 'bg-')} bg-current rounded-full`}
                  style={{ width: `${(chip.amount / chip.total) * 100}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                / {chip.total.toLocaleString()}원
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3 mt-auto">
        <button 
          onClick={() => alert("예산 알림 기능은 2차 개발 예정입니다.")}
          className="flex-1 p-4 bg-secondary rounded-2xl text-center flex flex-col items-center gap-2 hover:bg-secondary/80 transition-colors"
        >
          <Bell className="w-5 h-5 text-muted-foreground" />
          <p className="text-sm text-foreground font-medium">예산 알림</p>
        </button>
        <button 
          onClick={() => navigate(PATHS.CARD_RECOMMENDATION)}
          className="flex-1 p-4 bg-secondary rounded-2xl text-center flex flex-col items-center gap-2 hover:bg-secondary/80 transition-colors"
        >
          <CreditCard className="w-5 h-5 text-muted-foreground" />
          <p className="text-sm text-foreground font-medium">카드 추천</p>
        </button>
      </div>
    </div>
  );
}
