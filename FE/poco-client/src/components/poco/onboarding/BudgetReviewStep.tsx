import { useEffect, useState } from "react";
import { PieChart, AlertCircle, ChevronDown } from "lucide-react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { onboardingService } from "@/services/onboardingService";
import BottomCTA from "@/components/common/BottomCTA";

// 은행명 → 이모지 아이콘 매핑
const getBankIcon = (bankName: string): string => {
  if (!bankName) return "🏦";
  const n = bankName.toLowerCase();
  if (n.includes("신한")) return "🔷";
  if (n.includes("kb") || n.includes("국민")) return "🟡";
  if (n.includes("하나")) return "🟢";
  if (n.includes("우리")) return "🔵";
  if (n.includes("농협")) return "💚";
  if (n.includes("카카오")) return "💛";
  if (n.includes("토스")) return "💙";
  if (n.includes("케이뱅크") || n.includes("k뱅크")) return "🔶";
  if (n.includes("기업")) return "🏢";
  if (n.includes("산업")) return "🏭";
  if (n.includes("수협")) return "🐟";
  return "🏦";
};

// 백엔드 카테고리 ID 체계 (임시 하드코딩 - 실제 기획에 맞게 수정 가능)
const CATEGORIES = [
  { id: 1, name: "식비", icon: "🍱", defaultRatio: 0.3 },
  { id: 2, name: "생활비", icon: "🛒", defaultRatio: 0.2 },
  { id: 3, name: "교통", icon: "🚌", defaultRatio: 0.1 },
  { id: 4, name: "주거/고정비", icon: "🏠", defaultRatio: 0.15 },
  { id: 5, name: "쇼핑/여가", icon: "🛍️", defaultRatio: 0.1 },
  { id: 8, name: "비상금/저축", icon: "💰", defaultRatio: 0.15 },
];

interface BankAccount {
  accountId: number;
  bankName: string;
  accountName: string;
  accountNo: string;
  isMain: boolean;
}

interface CategoryBudgetItem {
  categoryId: number;
  categoryName: string;
  icon: string;
  amount: number;
  selectedAccountId?: number; // 매핑된 계좌
}

export const BudgetReviewStep = () => {
  const { setStep, salaryAmount, budgetRecommendationId } = useOnboardingStore();
  const { userId } = useAuthStore();
  const totalSalary = salaryAmount ?? 3_000_000;
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [items, setItems] = useState<CategoryBudgetItem[]>([]);

  // 연결된 계좌 로드 & 초기 예산 카테고리 설정
  useEffect(() => {
    if (!userId) return;
    setFetching(true);

    onboardingService.getAccounts(userId)
      .then((res) => {
        const accountList = res?.data?.items ?? res?.data ?? res?.items ?? [];
        let validAccounts: BankAccount[] = [];
        
        if (Array.isArray(accountList) && accountList.length > 0) {
          validAccounts = accountList.map((acc: any) => ({
            accountId: acc.accountId,
            bankName: acc.bankName ?? "",
            accountName: acc.name ?? acc.accountName ?? "알 수 없는 계좌",
            accountNo: acc.accountNo ?? "",
            isMain: !!acc.isMain,
          }));
        } else {
          // 계좌 없으면 임시 1개 생성
          validAccounts = [{
            accountId: 0,
            bankName: "주계좌",
            accountName: "급여 계좌",
            accountNo: "",
            isMain: true,
          }];
        }
        setAccounts(validAccounts);

        // 주거래 계좌 찾기 (없으면 첫 번째 계좌)
        const mainAccount = validAccounts.find(a => a.isMain) || validAccounts[0];

        // 카테고리별 예산 분배 (기본 비율 또는 AI 추천안 기반)
        const initialBudgetItems: CategoryBudgetItem[] = CATEGORIES.map((cat, idx) => {
          let amount = Math.round(totalSalary * cat.defaultRatio);
          
          // 마지막 항목에서 잔고 보정 (오차 수렴)
          if (idx === CATEGORIES.length - 1) {
            const sum = CATEGORIES.slice(0, idx).reduce((acc, c) => acc + Math.round(totalSalary * c.defaultRatio), 0);
            amount = totalSalary - sum;
          }

          return {
            categoryId: cat.id,
            categoryName: cat.name,
            icon: cat.icon,
            amount: amount,
            selectedAccountId: mainAccount.accountId, // 초기엔 모두 주거래 계좌로 매핑
          };
        });

        setItems(initialBudgetItems);
      })
      .catch(() => {
        setAccounts([]);
        setItems([]);
      })
      .finally(() => setFetching(false));
  }, [userId, totalSalary]);

  const updateAmount = (categoryId: number, val: string) => {
    const num = Number(val.replace(/[^0-9]/g, ""));
    setItems(items.map((b) => (b.categoryId === categoryId ? { ...b, amount: num } : b)));
  };

  const updateAccountMapping = (categoryId: number, accountId: number) => {
    setItems(items.map((b) => (b.categoryId === categoryId ? { ...b, selectedAccountId: accountId } : b)));
  };

  const currentTotal = items.reduce((s, b) => s + b.amount, 0);
  const remaining = totalSalary - currentTotal;
  const isOver = currentTotal > totalSalary;
  const isValid = items.length > 0 && !isOver && !fetching;

  const handleConfirm = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const today = new Date();
      const yearMonth = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}`;

      // AI 추천안 확정 (이후 Account 매핑 로직 진행)
      if (budgetRecommendationId) {
        // 기존엔 AI 추천안 확정을 빈 객체로 업데이트 했으나,
        // 이제 B안이므로 updateRecommendationItems를 통해 매핑 정보를 보낼 수 있어야 함
        // (현재 서비스 로직상 setBudget으로 한 번에 넘기도록 처리할 수도 있음)
        await onboardingService.confirmBudgetRecommendation(budgetRecommendationId);
      }
      
      // 총액 기준 예산 저장 (카테고리 + 계좌 매핑)
      const budgetPayload = {
        yearMonth,
        totalBudgetAmount: currentTotal,
        salaryAmount: totalSalary,
        budgetItems: items.map(item => ({
          mainCategoryId: item.categoryId,
          accountId: item.selectedAccountId,
          allocatedAmount: item.amount
        }))
      };
      
      await onboardingService.setupInitialBudget(userId, budgetPayload);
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
        <h1 className="text-xl font-bold text-foreground">내 예산 조정 & 통장 연결</h1>
      </div>
      <p className="text-muted-foreground mb-6 text-xs font-medium leading-relaxed">
        카테고리별로 예산을 분배하고, 해당 예산을 결제할 통장을 연결해주세요.
        <br />
        기준 금액:{" "}
        <span className="text-primary font-black">{totalSalary.toLocaleString()}원</span>
      </p>

      <div className="flex-1 overflow-y-auto pr-1 pb-40">
        {fetching ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-muted-foreground">초기 예산을 설정하는 중...</p>
          </div>
        ) : (
          <div className="space-y-4 mb-8">
            {items.map((item) => (
              <div
                key={item.categoryId}
                className="p-5 bg-white border border-slate-100 rounded-3xl relative shadow-sm hover:border-primary/30 hover:shadow-md transition-all animate-in slide-in-from-right-2 duration-300"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{item.icon}</span>
                    <h2 className="text-sm font-black text-slate-700">{item.categoryName}</h2>
                  </div>
                  <div className="flex items-center gap-1.5 focus-within:ring-2 focus-within:ring-primary/20 rounded-xl px-2 py-1 transition-all">
                    <input
                      type="text"
                      value={item.amount === 0 ? "" : item.amount.toLocaleString()}
                      onChange={(e) => updateAmount(item.categoryId, e.target.value)}
                      className="w-24 text-right text-lg font-black text-primary bg-transparent outline-none placeholder:text-slate-200"
                      placeholder="0"
                    />
                    <span className="text-sm font-bold text-slate-400">원</span>
                  </div>
                </div>

                <div className="border-t border-slate-50 pt-3 flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-400">결제 연결 통장</label>
                  <div className="relative group">
                    <select
                      value={item.selectedAccountId || ""}
                      onChange={(e) => updateAccountMapping(item.categoryId, Number(e.target.value))}
                      className="appearance-none bg-slate-50 border border-slate-100 text-slate-600 text-[11px] font-semibold rounded-xl pl-3 pr-8 py-2 outline-none focus:ring-2 focus:ring-primary/20 hover:bg-slate-100 transition-colors w-40 text-right cursor-pointer"
                    >
                      <option value="" disabled>통장 선택</option>
                      {accounts.map(acc => (
                        <option key={acc.accountId} value={acc.accountId}>
                          {getBankIcon(acc.bankName)} {acc.bankName} - {acc.accountName} 
                          {acc.isMain ? " (주)" : ""}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3 h-3 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none group-hover:text-primary transition-colors" />
                  </div>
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
                      기준 금액을 {(currentTotal - totalSalary).toLocaleString()}원 초과했습니다.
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
        )}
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
          {loading ? "저장 중..." : "최종 매핑 확정"}
        </BottomCTA>
      </div>
    </div>
  );
};
