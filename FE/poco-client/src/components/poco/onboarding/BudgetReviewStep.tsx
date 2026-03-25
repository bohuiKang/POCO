import { useEffect, useState } from "react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { onboardingService } from "@/services/onboardingService";
import BottomCTA from "@/components/common/BottomCTA";

  amount: number;
}

export const BudgetReviewStep = () => {
  const { setStep, salaryAmount, budgetRecommendationId } = useOnboardingStore();
  const { userId } = useAuthStore();
  const totalSalary = salaryAmount ?? 3_000_000;
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  useEffect(() => {
    if (!budgetRecommendationId) {
      setFetching(false);
      return;
    }
    setFetching(true);

    onboardingService.getBudgetRecommendation(budgetRecommendationId)
      .then((res) => {

  const updateAmount = (categoryId: number, val: string) => {
    const num = Number(val.replace(/[^0-9]/g, ""));
  const remaining = totalSalary - currentTotal;
  const isOver = currentTotal > totalSalary;
  // 모든 서브 통장이 카테고리를 선택했는지 확인
  const isAllCategoriesAssigned = subAccounts.every(acc => acc.categoryId !== undefined);
  const isValid = !isOver && !fetching && isAllCategoriesAssigned;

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
        <span className="text-primary font-black">{totalSalary.toLocaleString()}원</span>
      </p>

      <div className="flex-1 overflow-y-auto pr-1 pb-40">
        {fetching ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />

            {/* 잔액 표시 */}
            {mainAccount && (
              <div
                className={`p-4 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center py-6 transition-all duration-500 ${isOver
                  ? "bg-red-50 border-red-100 text-red-500"
                  : "bg-slate-50 border-slate-100 text-slate-400"
                  }`}
              >
                {isOver ? (
                  <>
                    <AlertCircle className="w-5 h-5 mb-2" />
                    <p className="text-[11px] font-bold tracking-tight">
                      기준 금액을 {(currentTotal - totalSalary).toLocaleString()}원 초과했습니다.
                    </p>
                  </>
                ) : (
                  <p className="text-[11px] font-black tracking-tight">
                    {`주거래 통장 (${mainAccount.bankName}) 남은 자금 : ${remaining.toLocaleString()}원`}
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
          {loading ? "저장 중..." : "최종 매핑 확정"}
        </BottomCTA>
      </div>
    </div>
  );
};
