import { useEffect, useState } from "react";
import { PieChart, AlertCircle, Sparkles } from "lucide-react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { onboardingService } from "@/services/onboardingService";
import BottomCTA from "@/components/common/BottomCTA";

// 카테고리별 이모지 아이콘 매핑 (임시)
const getCategoryIcon = (categoryId: number): string => {
  switch (categoryId) {
    case 1: return "🍔"; // 식비
    case 2: return "☕"; // 카페
    case 3: return "🚌"; // 교통
    case 4: return "🏠"; // 주거/통신
    case 5: return "🎁"; // 선물/경조사
    case 8: return "🏥"; // 의료/건강
    default: return "💰";
  }
};

const getCategoryName = (categoryId: number): string => {
  switch (categoryId) {
    case 1: return "식비";
    case 2: return "카페/간식";
    case 3: return "교통";
    case 4: return "주거/통신";
    case 5: return "선물/경조사";
    case 8: return "의료/건강";
    default: return `카테고리 ${categoryId}`;
  }
};

interface CategoryBudgetItem {
  id: number; // budgetRecommendationItemId
  mainCategoryId: number;
  categoryName: string;
  amount: number;
  icon: string;
}

export const BudgetReviewStep = () => {
  const { setStep, salaryAmount, budgetRecommendationId } = useOnboardingStore();
  const { userId } = useAuthStore();
  const totalSalary = salaryAmount ?? 3_000_000;
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [items, setItems] = useState<CategoryBudgetItem[]>([]);

  // AI 추천 데이터 로드
  useEffect(() => {
    if (!budgetRecommendationId) {
      setFetching(false);
      return;
    }
    setFetching(true);

    onboardingService.getBudgetRecommendation(budgetRecommendationId)
      .then((res) => {
        const data = res?.data ?? res;
        const recommendationItems = data?.items ?? [];

        const budgetItems: CategoryBudgetItem[] = recommendationItems.map((item: any) => ({
          id: item.budgetRecommendationItemId,
          mainCategoryId: item.mainCategoryId,
          categoryName: getCategoryName(item.mainCategoryId),
          amount: item.recommendedAmount ?? 0,
          icon: getCategoryIcon(item.mainCategoryId),
        }));

        setItems(budgetItems);
      })
      .catch((err) => {
        console.error("추천 데이터 로드 실패:", err);
      })
      .finally(() => setFetching(false));
  }, [budgetRecommendationId]);

  const updateAmount = (categoryId: number, val: string) => {
    const num = Number(val.replace(/[^0-9]/g, ""));
    setItems(items.map((b) => (b.mainCategoryId === categoryId ? { ...b, amount: num } : b)));
  };

  const currentTotal = items.reduce((s, b) => s + b.amount, 0);
  const remaining = totalSalary - currentTotal;
  const isOver = currentTotal > totalSalary;
  const isValid = items.length > 0 && currentTotal === totalSalary && !fetching;

  const handleConfirm = async () => {
    if (!userId || !budgetRecommendationId) return;
    try {
      setLoading(true);
      
      // 1. 카테고리별 수정된 내역 저장
      const updatedItems = items.map(item => ({
        mainCategoryId: item.mainCategoryId,
        recommendedAmount: item.amount
      }));
      await onboardingService.updateBudgetRecommendationItems(budgetRecommendationId, updatedItems);

      // 2. 추천안 확정
      await onboardingService.confirmBudgetRecommendation(budgetRecommendationId);
      
      setStep("BUDGET_COMPLETE");
    } catch (err) {
      console.error(err);
      alert("예산 저장에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col px-6 pt-10 pb-6 min-h-[100dvh] bg-background overflow-hidden">
      <div className="flex items-center gap-2 mb-1">
        <PieChart className="w-5 h-5 text-primary" />
        <h1 className="text-xl font-bold text-foreground">AI 추천 예산 조정</h1>
      </div>
      <p className="text-muted-foreground mb-6 text-xs font-medium leading-relaxed">
        AI가 분석한 소비 패턴에 따라 이번 달 예산을 추천해 드려요.
        <br />
        총 예산:{" "}
        <span className="text-primary font-black">{totalSalary.toLocaleString()}원</span>
      </p>

      <div className="flex-1 overflow-y-auto pr-1 pb-40">
        {fetching ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-muted-foreground">AI 추천 예산을 불러오는 중...</p>
          </div>
        ) : (
          <div className="space-y-3 mb-8">
            {items.map((item) => (
              <div
                key={item.mainCategoryId}
                className="p-4 bg-white border border-slate-100 rounded-3xl relative shadow-sm hover:border-primary/20 transition-all animate-in slide-in-from-right-2 duration-300"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">{item.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 overflow-hidden">
                      <p className="text-[11px] font-black text-[#2c3e50] uppercase tracking-[0.08em] truncate opacity-70">
                        소비 카테고리
                      </p>
                      <Sparkles className="shrink-0 w-2.5 h-2.5 text-primary fill-primary opacity-40" />
                    </div>
                    <p className="text-[10px] text-[#2c3e50] font-medium truncate opacity-50">{item.categoryName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item.amount === 0 ? "" : item.amount.toLocaleString()}
                    onChange={(e) => updateAmount(item.mainCategoryId, e.target.value)}
                    className="flex-1 min-w-0 text-xl font-black text-[#1A2B51] bg-transparent outline-none placeholder:text-slate-100"
                    placeholder="0"
                  />
                  <span className="text-lg font-bold text-[#2c3e50] opacity-80 shrink-0">원</span>
                </div>
              </div>
            ))}

            {/* 잔액 표시 */}
            {items.length > 0 && (
              <div
                className={`p-4 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center py-6 transition-all duration-500 ${remaining !== 0
                  ? "bg-red-50 border-red-100 text-red-500"
                  : "bg-emerald-50 border-emerald-100 text-emerald-500"
                  }`}
              >
                {isOver ? (
                  <>
                    <AlertCircle className="w-6 h-6 mb-2" />
                    <p className="text-base font-black tracking-tight uppercase">
                      기준 예산을 {(currentTotal - totalSalary).toLocaleString()}원 초과했습니다.
                    </p>
                  </>
                ) : (
                  <p className="text-base font-black tracking-tight uppercase">
                    {remaining === 0
                      ? "딱 맞춰 분배되었어요! ✨"
                      : `남은 금액 : ${remaining.toLocaleString()}원`}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 분배 현황 */}
      <div className="fixed bottom-28 left-6 right-6 max-w-[382px] mx-auto p-5 bg-white/95 backdrop-blur-xl rounded-[28px] border border-slate-100 shadow-2xl z-20 animate-in slide-in-from-bottom-10 duration-700">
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

      <div className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto p-6 bg-gradient-to-t from-background via-background to-transparent z-20 flex flex-col items-center">
        <BottomCTA onClick={handleConfirm} disabled={!isValid || loading}>
          {loading ? "저장 중..." : "최종 확정 및 분배 시작"}
        </BottomCTA>
      </div>
    </div>
  );
};
