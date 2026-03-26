import { useEffect, useState } from "react";
import { PieChart, AlertCircle, ChevronDown } from "lucide-react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { onboardingService } from "@/services/onboardingService";
import { accountService } from "@/services/accountService";
import type { AccountItem } from "@/services/accountService";
import BottomCTA from "@/components/common/BottomCTA";
import { getCategoryImage } from "@/lib/categoryUtils";

// 이모지 폴백 (SVG 이미지 매핑이 없을 때만 사용)
const getCategoryFallbackEmoji = (categoryId: number): string => {
  switch (categoryId) {
    case 1: return "🍔";
    case 2: return "☕";
    case 3: return "🚌";
    case 4: return "🏠";
    case 5: return "🏥";
    case 6: return "🎡";
    case 7: return "💰";
    case 8: return "💳";
    default: return "💳";
  }
};

const getCategoryName = (categoryId: number): string => {
  switch (categoryId) {
    case 1: return "식비 통장";
    case 2: return "생활비 통장";
    case 3: return "교통비 통장";
    case 4: return "주거/고정비 통장";
    case 5: return "의료/건강 통장";
    case 6: return "쇼핑/여가 통장";
    case 7: return "저축/목표 통장";
    case 8: return "주거래 통장";
    default: return "주거래 통장";
  }
};

interface CategoryBudgetItem {
  id: number;
  mainCategoryId: number;
  categoryName: string;
  amount: number;
  accountId: number | null;  // ← 연결 계좌 ID
}

export const BudgetReviewStep = () => {
  const { setStep, salaryAmount, budgetRecommendationId } = useOnboardingStore();
  const { userId } = useAuthStore();
  const totalSalary = salaryAmount ?? 3_000_000;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [items, setItems] = useState<CategoryBudgetItem[]>([]);
  const [accounts, setAccounts] = useState<AccountItem[]>([]);

  // AI 추천 데이터 + 서브 계좌 목록 동시 로드
  useEffect(() => {
    if (!userId) return;

    const loadData = async () => {
      try {
        setFetching(true);

        const [accRes] = await Promise.all([
          accountService.getAccounts(userId),
        ]);

        // 주거래 계좌 제외한 서브 계좌만 선택 대상
        const subAccounts = accRes.filter((a) => !a.isMain);
        setAccounts(subAccounts);

        if (!budgetRecommendationId) return;

        const res = await onboardingService.getBudgetRecommendation(budgetRecommendationId);
        const data = res?.data ?? res;
        const recommendationItems = data?.items ?? [];

        const budgetItems: CategoryBudgetItem[] = recommendationItems.map((item: any) => ({
          id: item.budgetRecommendationItemId,
          mainCategoryId: item.mainCategoryId,
          categoryName: getCategoryName(item.mainCategoryId),
          amount: item.recommendedAmount ?? 0,
          accountId: item.accountId ?? null,
        }));

        setItems(budgetItems);
      } catch (err) {
        console.error("데이터 로드 실패:", err);
      } finally {
        setFetching(false);
      }
    };

    loadData();
  }, [budgetRecommendationId, userId]);

  const updateAmount = (categoryId: number, val: string) => {
    const num = Number(val.replace(/[^0-9]/g, ""));
    setItems(items.map((b) => (b.mainCategoryId === categoryId ? { ...b, amount: num } : b)));
  };

  const updateAccount = (categoryId: number, accountId: number | null) => {
    setItems(items.map((b) => (b.mainCategoryId === categoryId ? { ...b, accountId } : b)));
  };

  const currentTotal = items.reduce((s, b) => s + b.amount, 0);
  const remaining = totalSalary - currentTotal;
  const isOver = currentTotal > totalSalary;
  const isValid = items.length > 0 && currentTotal === totalSalary && !fetching;

  const handleConfirm = async () => {
    if (!userId || !budgetRecommendationId) return;
    try {
      setLoading(true);

      // accountId 포함하여 전달 → 백엔드에서 계좌 카테고리 매핑 처리
      const updatedItems = items.map((item) => ({
        mainCategoryId: item.mainCategoryId,
        recommendedAmount: item.amount,
        accountId: item.accountId ?? undefined,
      }));
      await onboardingService.updateBudgetRecommendationItems(budgetRecommendationId, updatedItems);

      // 추천안 확정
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
        카테고리별 계좌를 연결하면 월급을 자동으로 분배해 드려요.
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
                className="p-4 bg-white border border-slate-100 rounded-3xl hover:border-primary/20 transition-all animate-in slide-in-from-right-2 duration-300"
              >

                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    {/* 카테고리 아이콘: SVG 우선, 없으면 이모지 폴백 */}
                    {(() => {
                      const imgSrc = getCategoryImage(item.mainCategoryId);
                      return imgSrc
                        ? <img src={imgSrc} alt={item.categoryName} className="w-7 h-7 object-contain shrink-0" />
                        : <span className="text-xl shrink-0">{getCategoryFallbackEmoji(item.mainCategoryId)}</span>;
                    })()}
                    <div className="flex-1 min-w-0">
                      <p className="text-md font-bold text-[#2c3e50] opacity-80 truncate">{item.categoryName}</p>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={item.amount === 0 ? "" : item.amount.toLocaleString()}
                    onChange={(e) => updateAmount(item.mainCategoryId, e.target.value)}
                    className="flex-1 min-w-0 text-lg font-black text-[#4A72C9] bg-transparent outline-none placeholder:text-slate-100 text-right"
                    placeholder="0"
                  />
                  <span className="text-lg font-bold text-[#2c3e50] opacity-80 shrink-0">원</span>
                  <div className="w-13 px-2 bg-primary/5 rounded-lg shrink-0 ml-1 text-right">
                    <span className="text-[12px] font-bold text-primary/80">
                      {((item.amount / totalSalary) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* 계좌 연결 선택 */}
                {accounts.length > 0 && (
                  <div className="relative">
                    <select
                      value={item.accountId ?? ""}
                      onChange={(e) =>
                        updateAccount(
                          item.mainCategoryId,
                          e.target.value ? Number(e.target.value) : null
                        )
                      }
                      className="w-full text-xs font-bold text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 pr-8 outline-none appearance-none cursor-pointer hover:border-primary/40 transition-colors"
                    >
                      <option value="">계좌 연결 안 함</option>
                      {accounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.bankName} · {acc.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  </div>
                )}
              </div>
            ))}

            {/* 잔액 표시 */}
            {items.length > 0 && (
              <div
                className={`p-4 rounded-3xl flex flex-col items-center justify-center py-6 transition-all duration-500 ${remaining !== 0 ? "text-red-500" : "text-emerald-500"}`}
              >
                {isOver ? (
                  <>
                    <AlertCircle className="w-6 h-6 mb-2" />
                    <p className="text-base font-black tracking-tight uppercase">
                      기준 예산을 {(currentTotal - totalSalary).toLocaleString()}원 초과했습니다.
                    </p>
                  </>
                ) : (
                  <p className="text-xl font-black tracking-tight uppercase">
                    {remaining === 0
                      ? "딱 맞춰 분배되었어요!"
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
          {loading ? "저장 중..." : "최종 확정"}
        </BottomCTA>
      </div>
    </div>
  );
};
