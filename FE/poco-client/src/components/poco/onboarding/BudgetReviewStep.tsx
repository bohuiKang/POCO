import { useEffect, useState } from "react";
import { X, PieChart, AlertCircle, Sparkles } from "lucide-react";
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

interface AccountBudgetItem {
  accountId: number;
  bankName: string;
  accountName: string;
  accountNo: string;
  isMain: boolean;
  amount: number;
  icon: string;
}

export const BudgetReviewStep = () => {
  const { setStep, salaryAmount, budgetRecommendationId } = useOnboardingStore();
  const { userId } = useAuthStore();
  const totalSalary = salaryAmount ?? 3_000_000;
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [items, setItems] = useState<AccountBudgetItem[]>([]);

  // 연결된 계좌 로드 → 계좌 수 기반 예산 초기값 분배
  useEffect(() => {
    if (!userId) return;
    setFetching(true);

    onboardingService.getAccounts(userId)
      .then((res) => {
        const accountList = res?.data?.items ?? res?.data ?? res?.items ?? [];
        if (!Array.isArray(accountList) || accountList.length === 0) {
          // 계좌 없으면 기본 1개로 폴백
          setItems([{
            accountId: 0,
            bankName: "주계좌",
            accountName: "급여 계좌",
            accountNo: "",
            isMain: true,
            amount: totalSalary,
            icon: "🏦",
          }]);
          return;
        }

        // 계좌 수 기반 균등 분배 (주계좌는 조금 더 할당)
        const mainCount = accountList.filter((a: { isMain?: boolean }) => a.isMain).length || 1;
        const total = totalSalary;

        const budgetItems: AccountBudgetItem[] = accountList.map((acc: {
          id: number;
          accountId?: number;
          bankName: string;
          name?: string;
          accountName?: string;
          accountNo?: string;
          isMain?: boolean;
        }, idx: number) => {
          const isMain = !!acc.isMain;
          // 주계좌 40%, 나머지 균등 분배
          const otherCount = accountList.length - mainCount;
          let amount = 0;
          if (isMain) {
            amount = Math.round((total * 0.4) / mainCount);
          } else {
            amount = otherCount > 0 ? Math.round((total * 0.6) / otherCount) : Math.round(total / accountList.length);
          }
          // 마지막 항목에서 잔액 보정
          if (idx === accountList.length - 1) {
            const currentSum = accountList.slice(0, idx).reduce((_s: number, _a: { isMain?: boolean }, i: number) => {
              const _isMain = !!accountList[i].isMain;
              const _otherCount = accountList.length - mainCount;
              if (_isMain) return _s + Math.round((total * 0.4) / mainCount);
              return _s + (_otherCount > 0 ? Math.round((total * 0.6) / _otherCount) : Math.round(total / accountList.length));
            }, 0);
            amount = total - currentSum;
          }

          return {
            accountId: acc.id ?? acc.accountId,
            bankName: acc.bankName ?? "",
            accountName: acc.name ?? acc.accountName ?? `계좌 ${idx + 1}`,
            accountNo: acc.accountNo ?? "",
            isMain,
            amount,
            icon: getBankIcon(acc.bankName ?? ""),
          };
        });

        setItems(budgetItems);
      })
      .catch(() => {
        setItems([{
          accountId: 0,
          bankName: "주계좌",
          accountName: "급여 계좌",
          accountNo: "",
          isMain: true,
          amount: totalSalary,
          icon: "🏦",
        }]);
      })
      .finally(() => setFetching(false));
  }, [userId, totalSalary]);

  const updateAmount = (accountId: number, val: string) => {
    const num = Number(val.replace(/[^0-9]/g, ""));
    setItems(items.map((b) => (b.accountId === accountId ? { ...b, amount: num } : b)));
  };

  const removeItem = (accountId: number) =>
    setItems(items.filter((b) => b.accountId !== accountId));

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

      if (budgetRecommendationId) {
        // AI 추천안 확정 (계좌별 금액을 무시하고 총액만 저장)
        await onboardingService.confirmBudgetRecommendation(budgetRecommendationId);
      } else {
        // 총액 기준 예산 저장 (계좌별 합산)
        await onboardingService.setupInitialBudget(userId, {
          yearMonth,
          totalBudgetAmount: currentTotal,
          budgetItems: [],
        });
      }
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
        연결된 통장별로 이번 달 예산을 배분해주세요.
        <br />
        기준 금액:{" "}
        <span className="text-primary font-black">{totalSalary.toLocaleString()}원</span>
      </p>

      <div className="flex-1 overflow-y-auto pr-1 pb-40">
        {fetching ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-muted-foreground">연결된 계좌를 불러오는 중...</p>
          </div>
        ) : (
          <div className="space-y-3 mb-8">
            {items.map((item) => (
              <div
                key={item.accountId}
                className="p-4 bg-white border border-slate-100 rounded-3xl relative shadow-sm hover:border-primary/20 transition-all animate-in slide-in-from-right-2 duration-300"
              >
                {!item.isMain && (
                  <button
                    onClick={() => removeItem(item.accountId)}
                    className="absolute top-4 right-4 p-1 text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">{item.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 overflow-hidden">
                      <p className="text-[11px] font-black text-[#2c3e50] uppercase tracking-[0.08em] truncate opacity-70">
                        {item.bankName}
                      </p>
                      {item.isMain && (
                        <span className="shrink-0 text-[9px] font-black text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
                          주거래
                        </span>
                      )}
                      <Sparkles className="shrink-0 w-2.5 h-2.5 text-primary fill-primary opacity-40" />
                    </div>
                    <p className="text-[10px] text-[#2c3e50] font-medium truncate opacity-50">{item.accountName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item.amount === 0 ? "" : item.amount.toLocaleString()}
                    onChange={(e) => updateAmount(item.accountId, e.target.value)}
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
                className={`p-4 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center py-6 transition-all duration-500 ${isOver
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
