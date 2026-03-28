import { useEffect, useState } from "react";
import { PieChart, AlertCircle, ChevronDown } from "lucide-react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { onboardingService } from "@/services/onboardingService";
import { accountService } from "@/services/accountService";
import type { AccountItem } from "@/services/accountService";
import BottomCTA from "@/components/common/BottomCTA";
import { getCategoryImage } from "@/lib/categoryUtils";
import InstitutionIcon from "@/components/common/InstitutionIcon";
import SelectBottomSheet from "@/components/common/SelectBottomSheet";

const CATEGORY_LIST = ["식비", "생활비", "교통", "주거/고정비", "의료/건강", "쇼핑/여가", "저축/목표"];
const CATEGORY_NAME_TO_ID: Record<string, number> = {
  "식비": 1,
  "생활비": 2,
  "교통": 3,
  "주거/고정비": 4,
  "의료/건강": 5,
  "쇼핑/여가": 6,
  "저축/목표": 7,
};

const getCategoryName = (categoryId: number): string => {
  switch (categoryId) {
    case 1: return "식비";
    case 2: return "생활비";
    case 3: return "교통";
    case 4: return "주거/고정비";
    case 5: return "의료/건강";
    case 6: return "쇼핑/여가";
    case 7: return "저축/목표";
    case 8: return "주거래";
    default: return "기타";
  }
};

// 통장에 배정된 카테고리+금액 항목
interface AccountBudgetItem {
  budgetItemId: number;        // recommendation item ID (PUT 시 필요)
  mainCategoryId: number;
  categoryName: string;
  amount: number;
  accountId: number;           // 어느 통장에 배정됐는지
}

export const BudgetReviewStep = () => {
  const { setStep, salaryAmount, budgetRecommendationId } = useOnboardingStore();
  const { userId } = useAuthStore();
  const totalSalary = salaryAmount ?? 0;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // 통장 목록 (주거래 포함)
  const [subAccounts, setSubAccounts] = useState<AccountItem[]>([]);
  const [primaryAccount, setPrimaryAccount] = useState<AccountItem | null>(null);

  // 통장별 배정 현황 (AI 결과)
  const [accountItems, setAccountItems] = useState<AccountBudgetItem[]>([]);

  // 카테고리 편집 모달 상태
  const [editingAccountId, setEditingAccountId] = useState<number | null>(null);

  useEffect(() => {
    if (!userId) return;

    const loadData = async () => {
      try {
        setFetching(true);

        const accRes = await accountService.getAccounts(userId);
        const primary = accRes.find((a) => a.isMain) ?? null;
        const subs = accRes.filter((a) => !a.isMain);
        setPrimaryAccount(primary);
        setSubAccounts(subs);

        if (!budgetRecommendationId) return;

        const res = await onboardingService.getBudgetRecommendation(budgetRecommendationId);
        const data = res?.data ?? res;
        const recommendationItems: any[] = data?.items ?? [];

        // accountId가 있는 항목만 통장 배정으로 처리
        const mapped: AccountBudgetItem[] = recommendationItems
          .filter((item: any) => item.accountId != null)
          .map((item: any) => ({
            budgetItemId: item.budgetRecommendationItemId,
            mainCategoryId: item.mainCategoryId,
            categoryName: getCategoryName(item.mainCategoryId),
            amount: item.recommendedAmount ?? 0,
            accountId: item.accountId,
          }));

        setAccountItems(mapped);
      } catch (err) {
        console.error("데이터 로드 실패:", err);
      } finally {
        setFetching(false);
      }
    };

    loadData();
  }, [budgetRecommendationId, userId]);

  const updateAmount = (accountId: number, val: string) => {
    const num = Number(val.replace(/[^0-9]/g, ""));
    setAccountItems((prev) =>
      prev.map((item) => (item.accountId === accountId ? { ...item, amount: num } : item))
    );
  };

  const updateCategory = (accountId: number, categoryName: string) => {
    const categoryId = CATEGORY_NAME_TO_ID[categoryName];
    if (!categoryId) return;

    setAccountItems((prev) =>
      prev.map((item) =>
        item.accountId === accountId
          ? { ...item, mainCategoryId: categoryId, categoryName }
          : item
      )
    );
    setEditingAccountId(null);
  };

  const currentTotal = accountItems.reduce((s, b) => s + b.amount, 0);
  const remaining = totalSalary - currentTotal;
  const isOver = currentTotal > totalSalary;

  // 카테고리 중복 체크
  const categoryIds = accountItems.map((item) => item.mainCategoryId);
  const isDuplicate = new Set(categoryIds).size !== categoryIds.length;

  // AI는 통장 수만큼만 배분하고 남은 금액은 주거래 계좌 보관 → 전액 일치 불필요
  const isValid = accountItems.length > 0 && !isOver && !isDuplicate && !fetching;

  const handleConfirm = async () => {
    if (!userId || !budgetRecommendationId) return;
    try {
      setLoading(true);

      const updatedItems = accountItems.map((item) => ({
        mainCategoryId: item.mainCategoryId,
        recommendedAmount: item.amount,
        accountId: item.accountId,
      }));
      await onboardingService.updateBudgetRecommendationItems(budgetRecommendationId, updatedItems);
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
        <h1 className="text-xl font-bold text-foreground">AI 예산 분배</h1>
      </div>
      <p className="text-muted-foreground mb-6 text-xs font-medium leading-relaxed">
        AI가 내 통장에 카테고리와 예산을 배정했어요.
        <br />
        금액을 조정한 뒤 최종 확정하세요.
        <br />
        총 예산:{" "}
        <span className="text-primary font-black">{totalSalary.toLocaleString()}원</span>
      </p>

      <div className="flex-1 overflow-y-auto pr-1 pb-40">
        {fetching ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-muted-foreground">AI 예산 분배 결과를 불러오는 중...</p>
          </div>
        ) : (
          <div className="space-y-3 mb-8">
            {/* 통장별 배정 항목 */}
            {accountItems.map((item) => {
              const acc = subAccounts.find((a) => a.id === item.accountId);
              const categoryImg = getCategoryImage(item.mainCategoryId);

              return (
                <div
                  key={item.accountId}
                  className="p-4 bg-white border border-slate-100 rounded-3xl hover:border-primary/20 transition-all animate-in slide-in-from-right-2 duration-300"
                >
                  {/* 통장 정보 */}
                  <div className="flex items-center gap-3 mb-3">
                    <InstitutionIcon
                      type={acc?.bankName?.includes("증권") ? "invest" : "bank"}
                      name={acc?.bankName ?? ""}
                      size="w-10 h-10"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-black text-slate-700 truncate">
                        {acc?.bankName ?? "알 수 없는 통장"}
                      </p>
                      <p className="text-[11px] text-slate-400 font-medium truncate">
                        {acc?.accountNo ?? ""}
                      </p>
                    </div>
                    {/* 카테고리 뱃지 -> 클릭 시 수정 가능 */}
                    <button
                      onClick={() => setEditingAccountId(item.accountId)}
                      className="flex items-center gap-1.5 bg-primary/8 hover:bg-primary/15 transition-colors rounded-xl px-2.5 py-1.5 shrink-0"
                    >
                      {categoryImg && (
                        <img src={categoryImg} alt={item.categoryName} className="w-4 h-4 object-contain" />
                      )}
                      <span className="text-[11px] font-black text-primary">{item.categoryName}</span>
                      <ChevronDown className="w-3 h-3 text-primary/60" />
                    </button>
                  </div>

                  {/* 금액 입력 */}
                  <div className="flex items-center justify-end gap-1 border-t border-slate-50 pt-3">
                    <input
                      type="text"
                      value={item.amount === 0 ? "" : item.amount.toLocaleString()}
                      onChange={(e) => updateAmount(item.accountId, e.target.value)}
                      className="flex-1 text-xl font-black text-[#4A72C9] bg-transparent outline-none placeholder:text-slate-200 text-right"
                      placeholder="0"
                    />
                    <span className="text-lg font-bold text-slate-600 shrink-0">원</span>
                    <div className="w-13 px-2 bg-primary/5 rounded-lg shrink-0 ml-1 text-right">
                      <span className="text-[12px] font-bold text-primary/80">
                        {((item.amount / totalSalary) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* 주거래 계좌 — 남은 금액 보관 */}
            {primaryAccount && (
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-3xl">
                <div className="flex items-center gap-3">
                  <InstitutionIcon
                    type={primaryAccount.bankName?.includes("증권") ? "invest" : "bank"}
                    name={primaryAccount.bankName ?? ""}
                    size="w-10 h-10"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-black text-slate-700 truncate">
                      {primaryAccount.bankName} <span className="text-primary text-[10px] font-black ml-1">주거래</span>
                    </p>
                    <p className="text-[11px] text-slate-400 font-medium truncate">
                      {primaryAccount.accountNo}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[11px] font-bold text-slate-400">남은 금액 보관</p>
                    <p className="text-base font-black text-slate-600">
                      {remaining >= 0 ? remaining.toLocaleString() : 0}원
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 초과/중복/완료 상태 표시 */}
            {accountItems.length > 0 && (
              <div
                className={`p-4 rounded-3xl flex flex-col items-center justify-center py-6 transition-all duration-500 ${isDuplicate || isOver ? "text-red-500" : "text-emerald-500"
                  }`}
              >
                {isDuplicate ? (
                  <>
                    <AlertCircle className="w-6 h-6 mb-2" />
                    <p className="text-xl font-black tracking-tight uppercase">
                      카테고리가 중복되었습니다.
                    </p>
                  </>
                ) : isOver ? (
                  <>
                    <AlertCircle className="w-6 h-6 mb-2" />
                    <p className="text-base font-black tracking-tight uppercase">
                      기준 예산을 {(currentTotal - totalSalary).toLocaleString()}원 초과했습니다.
                    </p>
                  </>
                ) : remaining === 0 ? (
                  <p className="text-xl font-black tracking-tight uppercase">
                    딱 맞춰 분배되었어요!
                  </p>
                ) : (
                  <>
                    <p className="text-xl font-black tracking-tight uppercase">
                      분배 완료
                    </p>
                    <p className="text-xs font-bold mt-1 opacity-70">
                      남은 {remaining.toLocaleString()}원은 주거래 계좌에 보관됩니다
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 카테고리 선택 바텀시트 */}
      {editingAccountId !== null && (
        <SelectBottomSheet
          title="카테고리 변경"
          items={CATEGORY_LIST}
          iconType="category"
          initialSelected={accountItems.find(i => i.accountId === editingAccountId)?.categoryName}
          onSelect={(name) => updateCategory(editingAccountId, name)}
          onClose={() => setEditingAccountId(null)}
        />
      )}

      {/* 분배 현황 바 */}
      <div className="fixed bottom-28 left-6 right-6 max-w-[382px] mx-auto p-5 bg-white/95 backdrop-blur-xl rounded-[28px] border border-slate-100 z-20 animate-in slide-in-from-bottom-10 duration-700">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full animate-pulse ${isDuplicate || isOver ? "bg-red-500" : "bg-primary"}`} />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              분배 현황
            </span>
          </div>
          <span className={`text-base font-black ${isDuplicate || isOver ? "text-red-500" : "text-primary"}`}>
            {currentTotal.toLocaleString()}원
          </span>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-700 ease-out ${isDuplicate || isOver ? "bg-red-500" : "bg-primary"}`}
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
