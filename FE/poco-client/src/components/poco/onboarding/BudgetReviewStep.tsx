import { useState } from "react";
import { Plus, X, PieChart, AlertCircle, Sparkles } from "lucide-react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { onboardingService } from "@/services/onboardingService";
import BottomCTA from "@/components/common/BottomCTA";

// 카테고리명 → mainCategoryId 매핑 (poco_core.main_categories 기준)
// 1:FOOD, 2:LIVING, 3:TRANSPORT, 4:FIXED, 5:LEISURE, 6:HEALTH, 7:SAVING, 8:MAIN
const CATEGORY_ID_MAP: Record<string, number> = {
  "식비": 1,
  "생활비": 2,
  "교통": 3,
  "주거/고정비": 4,
  "쇼핑/여가": 5,
  "의료/건강": 6,
  "저축": 7,
  "주거래": 8,
};

const CATEGORY_ICONS: Record<string, string> = {
  "식비": "🍱",
  "생활비": "🏠",
  "교통": "🚗",
  "주거/고정비": "🏢",
  "쇼핑/여가": "🎬",
  "의료/건강": "💊",
  "저축": "💰",
  "주거래": "🏦",
};

const ALL_CATEGORIES = Object.keys(CATEGORY_ID_MAP).map((name) => ({
  name,
  icon: CATEGORY_ICONS[name] ?? "📦",
}));

// 급여 기반 AI 추천 비중
const getRecommendations = (total: number) => [
  { category: "식비", amount: Math.round(total * 0.30) },
  { category: "생활비", amount: Math.round(total * 0.20) },
  { category: "교통", amount: Math.round(total * 0.10) },
  { category: "주거/고정비", amount: Math.round(total * 0.15) },
  { category: "쇼핑/여가", amount: Math.round(total * 0.10) },
  { category: "주거래", amount: Math.round(total * 0.15) },
];

interface BudgetItem {
  category: string;
  icon: string;
  amount: number;
}

export const BudgetReviewStep = () => {
  const { setStep, salaryAmount } = useOnboardingStore();
  const { userId } = useAuthStore();
  const totalSalary = salaryAmount ?? 3000000;
  const [loading, setLoading] = useState(false);

  const [items, setItems] = useState<BudgetItem[]>(
    getRecommendations(totalSalary).map((r) => ({
      ...r,
      icon: CATEGORY_ICONS[r.category] ?? "📦",
    }))
  );

  const addCategory = (cat: { name: string; icon: string }) => {
    if (items.some((b) => b.category === cat.name)) return;
    setItems([...items, { category: cat.name, icon: cat.icon, amount: 0 }]);
  };

  const removeCategory = (name: string) =>
    setItems(items.filter((b) => b.category !== name));

  const updateAmount = (name: string, val: string) => {
    const num = Number(val.replace(/[^0-9]/g, ""));
    setItems(items.map((b) => (b.category === name ? { ...b, amount: num } : b)));
  };

  const currentTotal = items.reduce((s, b) => s + b.amount, 0);
  const remaining = totalSalary - currentTotal;
  const isOver = currentTotal > totalSalary;
  const isValid = items.length > 0 && !isOver;

  const handleConfirm = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const today = new Date();
      const yearMonth = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}`;
      await onboardingService.setupInitialBudget(userId, {
        yearMonth,
        totalBudgetAmount: currentTotal,
        budgetItems: items.map((b) => ({
          mainCategoryId: CATEGORY_ID_MAP[b.category] ?? 9,
          allocatedAmount: b.amount,
        })),
      });
      setStep("BUDGET_COMPLETE");
    } catch {
      alert("예산 저장에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col px-6 pt-10 pb-6 min-h-[100dvh] bg-background overflow-hidden">
      <div className="flex items-center gap-2 mb-1">
        <PieChart className="w-5 h-5 text-primary" />
        <h1 className="text-xl font-bold text-foreground">내 예산 조정하기</h1>
      </div>
      <p className="text-muted-foreground mb-6 text-xs font-medium leading-relaxed">
        AI 추천안을 기반으로 이번 달 예산을 분배해주세요.
        <br />
        기준 금액:{" "}
        <span className="text-primary font-black">{totalSalary.toLocaleString()}원</span>
      </p>

      <div className="flex-1 overflow-y-auto pr-1 pb-40">
        <div className="space-y-3 mb-8">
          {items.map((item) => (
            <div
              key={item.category}
              className="p-4 bg-white border border-slate-100 rounded-3xl relative shadow-sm hover:border-primary/20 transition-all animate-in slide-in-from-right-2 duration-300"
            >
              <button
                onClick={() => removeCategory(item.category)}
                className="absolute top-4 right-4 p-1 text-slate-300 hover:text-red-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">{item.icon}</span>
                <div className="flex items-center gap-1.5">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">
                    {item.category}
                  </p>
                  <Sparkles className="w-2.5 h-2.5 text-primary fill-primary opacity-40" />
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

          {/* 잔액 표시 */}
          {items.length > 0 && (
            <div
              className={`p-4 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center py-6 transition-all duration-500 ${
                isOver
                  ? "bg-red-50 border-red-100 text-red-500"
                  : "bg-slate-50 border-slate-100 text-slate-400"
              }`}
            >
              {isOver ? (
                <>
                  <AlertCircle className="w-5 h-5 mb-2" />
                  <p className="text-[11px] font-bold tracking-tight">
                    기준 예산을 {(currentTotal - totalSalary).toLocaleString()}원 초과했습니다.
                  </p>
                </>
              ) : (
                <p className="text-[11px] font-black tracking-tight">
                  {remaining === 0
                    ? "딱 맞춰 분배되었어요! ✨"
                    : `남은 금액 : ${remaining.toLocaleString()}원`}
                </p>
              )}
            </div>
          )}
        </div>

        {/* 항목 추가 */}
        <div className="space-y-4">
          <h2 className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">
            항목 추가하기
          </h2>
          <div className="flex flex-wrap gap-2">
            {ALL_CATEGORIES.filter((c) => !items.some((b) => b.category === c.name)).map((cat) => (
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

      {/* 분배 현황 */}
      <div className="fixed bottom-28 left-6 right-6 p-5 bg-white/95 backdrop-blur-xl rounded-[28px] border border-slate-100 shadow-2xl z-20 animate-in slide-in-from-bottom-10 duration-700">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full animate-pulse ${isOver ? "bg-red-500" : "bg-primary"}`} />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              분배 현황
            </span>
          </div>
          <span className={`text-base font-black ${isOver ? "text-red-500" : "text-primary"}`}>
            {currentTotal.toLocaleString()}원
          </span>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-700 ease-out ${isOver ? "bg-red-500" : "bg-primary"}`}
            style={{ width: `${Math.min((currentTotal / totalSalary) * 100, 100)}%` }}
          />
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent z-20 flex flex-col items-center">
        <BottomCTA onClick={handleConfirm} disabled={!isValid || loading}>
          {loading ? "저장 중..." : "최종 확정 및 분배 시작"}
        </BottomCTA>
      </div>
    </div>
  );
};
