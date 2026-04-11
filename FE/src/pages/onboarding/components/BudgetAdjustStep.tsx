import BottomCTA from "@/components/common/BottomCTA";
import { useState } from "react";
import { Plus, X, PieChart, AlertCircle, Sparkles } from "lucide-react";

interface BudgetAdjustStepProps {
  onNext: (budgets: any[]) => void;
  totalSalary: number;
  initialRecommendations?: any[];
}

const CATEGORY_ICONS: Record<string, string> = {
    "식비": "🍱",
    "생활비": "🏠",
    "자기계발": "📚",
    "취미/여가": "🎬",
    "차량/교통": "🚗",
    "저축/투자": "💰",
    "비상금": "🚨",
    "기타": "📦",
    "쇼핑/패션": "🛍️",
};

const ALL_CATEGORIES = [
  { name: "식비", icon: "🍱" },
  { name: "생활비", icon: "🏠" },
  { name: "자기계발", icon: "📚" },
  { name: "취미/여가", icon: "🎬" },
  { name: "차량/교통", icon: "🚗" },
  { name: "저축/투자", icon: "💰" },
  { name: "비상금", icon: "🚨" },
  { name: "쇼핑/패션", icon: "🛍️" },
  { name: "기타", icon: "📦" }
];

export default function BudgetAdjustStep({ onNext, totalSalary, initialRecommendations }: BudgetAdjustStepProps) {
  // Use initial recommendations if provided, otherwise empty
  const [selectedBudgets, setSelectedBudgets] = useState<any[]>(
    initialRecommendations ? initialRecommendations.map(r => ({
      ...r,
      icon: CATEGORY_ICONS[r.category] || "📦"
    })) : []
  );

  const addCategory = (cat: { name: string, icon: string }) => {
    if (selectedBudgets.some(b => b.category === cat.name)) return;
    setSelectedBudgets([...selectedBudgets, { category: cat.name, amount: 0, icon: cat.icon }]);
  };

  const removeCategory = (category: string) => {
    setSelectedBudgets(selectedBudgets.filter(b => b.category !== category));
  };

  const updateAmount = (category: string, amount: string) => {
    const val = Number(amount.replace(/[^0-9]/g, ""));
    setSelectedBudgets(selectedBudgets.map(b => b.category === category ? { ...b, amount: val } : b));
  };

  const currentTotal = selectedBudgets.reduce((acc, curr) => acc + curr.amount, 0);
  const remaining = totalSalary - currentTotal;
  const isOver = currentTotal > totalSalary;
  const isValid = selectedBudgets.length > 0 && !isOver;

  return (
    <div className="flex-1 flex flex-col px-6 pt-10 pb-6 h-full bg-background -mx-6 overflow-hidden">
      <div className="flex items-center gap-2 mb-1">
          <PieChart className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-bold text-foreground">내 예산 조정하기</h1>
      </div>
      <p className="text-muted-foreground mb-6 text-[11px] font-medium leading-relaxed tracking-tight">
          AI 추천안을 기반으로 이번 주기에 사용할 예산을 분배해주세요.<br />
          기준 금액 : <span className="text-primary font-black">{totalSalary.toLocaleString()}원</span>
      </p>

      <div className="flex-1 overflow-y-auto pr-1 scrollbar-hide">
        <div className="space-y-3 mb-8">
            {selectedBudgets.map((item) => (
                <div key={item.category} className="p-4 bg-white border border-slate-100 rounded-[24px] relative shadow-sm hover:border-primary/20 transition-all group animate-in slide-in-from-right-2 duration-300">
                    <button 
                        onClick={() => removeCategory(item.category)}
                        className="absolute top-4 right-4 p-1 text-slate-300 hover:text-red-500 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                    
                    <div className="flex items-center gap-2 mb-3">
                        <span className="text-lg">{item.icon}</span>
                        <div className="flex items-center gap-1.5">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">{item.category}</p>
                            {initialRecommendations?.some(r => r.category === item.category) && (
                                <Sparkles className="w-2.5 h-2.5 text-primary fill-primary opacity-40" />
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <input 
                            type="text"
                            value={item.amount === 0 ? "" : item.amount.toLocaleString()}
                            onChange={(e) => updateAmount(item.category, e.target.value)}
                            className="flex-1 text-2xl font-black bg-transparent outline-none placeholder:text-slate-100"
                            placeholder="0"
                        />
                        <span className="text-lg font-bold text-slate-300">원</span>
                    </div>
                </div>
            ))}

            {selectedBudgets.length > 0 && (
                <div className={`p-4 rounded-[24px] border-2 border-dashed flex flex-col items-center justify-center py-6 transition-all duration-500 ${
                    isOver ? 'bg-red-50 border-red-100 text-red-500' : 'bg-slate-50 border-slate-100 text-slate-400'
                }`}>
                    {isOver ? (
                        <>
                            <AlertCircle className="w-5 h-5 mb-2" />
                            <p className="text-[11px] font-bold tracking-tight">기준 예산을 {(currentTotal - totalSalary).toLocaleString()}원 초과했습니다.</p>
                        </>
                    ) : (
                        <p className="text-[11px] font-black tracking-tight">{remaining === 0 ? "딱 맞춰 분배되었어요! ✨" : `남은 금액 : ${remaining.toLocaleString()}원`}</p>
                    )}
                </div>
            )}
        </div>

        <div className="space-y-4 pb-48">
            <h2 className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] px-1">항목 추가하기</h2>
            <div className="flex flex-wrap gap-2 px-1">
                {ALL_CATEGORIES.filter(c => !selectedBudgets.some(b => b.category === c.name)).map(cat => (
                    <button
                        key={cat.name}
                        onClick={() => addCategory(cat)}
                        className="px-3 py-2 rounded-xl border border-slate-100 bg-white text-[10px] font-bold text-slate-500 flex items-center gap-1.5 hover:border-primary hover:text-primary transition-all active:scale-95 shadow-sm"
                    >
                        <Plus className="w-2.5 h-2.5" />
                        <span>{cat.icon}</span>
                        {cat.name}
                    </button>
                ))}
            </div>
        </div>
      </div>

      <div className="fixed bottom-32 left-6 right-6 p-5 bg-white/95 backdrop-blur-xl rounded-[28px] border border-slate-100 shadow-2xl z-20 animate-in slide-in-from-bottom-10 duration-700">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isOver ? 'bg-red-500 animate-pulse' : 'bg-primary animate-pulse'}`} />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">분배 현황</span>
            </div>
            <span className={`text-base font-black ${isOver ? 'text-red-500' : 'text-primary'}`}>
                {currentTotal.toLocaleString()}원
            </span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div 
                    className={`h-full transition-all duration-700 ease-out ${isOver ? 'bg-red-500' : 'bg-primary'}`}
                    style={{ width: `${Math.min((currentTotal / totalSalary) * 100, 100)}%` }}
                />
          </div>
      </div>

      <BottomCTA onClick={() => onNext(selectedBudgets)} disabled={!isValid}>
        최종 확정 및 분배 시작
      </BottomCTA>
    </div>
  );
}
