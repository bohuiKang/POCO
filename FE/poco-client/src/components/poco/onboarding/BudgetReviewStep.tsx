import { useEffect, useState } from "react";
import { PieChart, AlertCircle, ChevronDown } from "lucide-react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { onboardingService } from "@/services/onboardingService";
import BottomCTA from "@/components/common/BottomCTA";

// Bank Icons
import shinhanIcon from "@/assets/banks/shinhan.png";
import kbIcon from "@/assets/banks/kb.png";
import hanaIcon from "@/assets/banks/hana.png";
import wooriIcon from "@/assets/banks/woori.png";
import nhIcon from "@/assets/banks/nh.svg";
import kakaoIcon from "@/assets/banks/kakao.png";
import tossIcon from "@/assets/banks/toss.png";
import ibkIcon from "@/assets/banks/ibk.svg";

// 은행명 → 에셋 아이콘 매핑
const getBankIcon = (bankName: string) => {
  if (!bankName) return <span className="text-xl">🏦</span>;
  const n = bankName.toLowerCase();
  
  let src = "";
  if (n.includes("신한")) src = shinhanIcon;
  else if (n.includes("kb") || n.includes("국민")) src = kbIcon;
  else if (n.includes("하나")) src = hanaIcon;
  else if (n.includes("우리")) src = wooriIcon;
  else if (n.includes("농협")) src = nhIcon;
  else if (n.includes("카카오")) src = kakaoIcon;
  else if (n.includes("토스")) src = tossIcon;
  else if (n.includes("기업") || n.includes("ibk")) src = ibkIcon;

  if (src) {
    return <img src={src} alt={bankName} className="w-6 h-6 rounded-full object-cover shrink-0 border border-slate-100 shadow-sm bg-white" />;
  }
  return <span className="text-xl">🏦</span>;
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

interface AccountBudgetItem {
  accountId: number;
  bankName: string;
  accountName: string;
  categoryId?: number;
  amount: number;
}

export const BudgetReviewStep = () => {
  const { setStep, salaryAmount, budgetRecommendationId } = useOnboardingStore();
  const { userId } = useAuthStore();
  const totalSalary = salaryAmount ?? 3_000_000;
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [mainAccount, setMainAccount] = useState<BankAccount | null>(null);
  const [subAccounts, setSubAccounts] = useState<AccountBudgetItem[]>([]);
  const [aiRecs, setAiRecs] = useState<Record<number, number>>({});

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
            accountId: acc.accountId ?? acc.id ?? Math.floor(Math.random() * 10000) + 1,
            bankName: acc.bankName ?? "",
            accountName: acc.name ?? acc.accountName ?? "알 수 없는 계좌",
            accountNo: acc.accountNo ?? "",
            isMain: !!acc.isMain,
          }));
        } else {
          // 계좌 없으면 임시 1개 생성
          validAccounts = [{
            accountId: 999999,
            bankName: "주계좌",
            accountName: "급여 계좌",
            accountNo: "",
            isMain: true,
          }];
        }
        
        let aiRecMap: Record<number, number> = {};
        
        // AI 추천안이 있으면 항목들을 불러옴
        if (budgetRecommendationId) {
          onboardingService.getBudgetRecommendation(budgetRecommendationId)
            .then(recRes => {
              const items = recRes?.data?.items ?? recRes?.items ?? [];
              if (Array.isArray(items)) {
                items.forEach((it: any) => {
                  aiRecMap[it.mainCategoryId] = it.recommendedAmount ?? 0;
                });
                setAiRecs(aiRecMap);
              }
            })
            .catch(e => console.error("AI 추천 내역을 불러오는데 실패했습니다.", e));
        }
        
        // 주거래 계좌 찾기
        const mainAcc = validAccounts.find(a => a.isMain) || validAccounts[0];
        setMainAccount(mainAcc);

        // 서브 계좌 목록
        const subAccs = validAccounts.filter(a => a.accountId !== mainAcc.accountId);
        
        // 각 서브 계좌에 대해 예산 분배 (자동 매핑)
        let initialBudgetItems: AccountBudgetItem[] = [];
        if (subAccs.length > 0) {
          initialBudgetItems = subAccs.map((acc, idx) => {
            // 카테고리 순차 할당 (식비 -> 생활비 -> 교통 -> ...)
            const catInfo = CATEGORIES[idx % CATEGORIES.length];
            const recommendedAmount = aiRecMap[catInfo.id];
            
            // AI 추천 금액이 있으면 우선 적용, 없으면 기본 비율 * 급여로 자동 할당
            const defaultAllocated = Math.floor(totalSalary * catInfo.defaultRatio / 10000) * 10000; // 만원 단위 절사
            const finalAmount = recommendedAmount !== undefined ? Number(recommendedAmount) : defaultAllocated;
            
            return {
              accountId: acc.accountId,
              bankName: acc.bankName,
              accountName: acc.accountName,
              categoryId: catInfo.id,
              amount: finalAmount
            };
          });
        }

        setSubAccounts(initialBudgetItems);
      })
      .catch(() => {
        setMainAccount(null);
        setSubAccounts([]);
      })
      .finally(() => setFetching(false));
  }, [userId, totalSalary, budgetRecommendationId]);

  const updateAmount = (accountId: number, val: string) => {
    const num = Number(val.replace(/[^0-9]/g, ""));
    setSubAccounts(subAccounts.map((b) => (b.accountId === accountId ? { ...b, amount: num } : b)));
  };

  const updateCategoryMapping = (accountId: number, categoryId: number) => {
    setSubAccounts(subAccounts.map((b) => {
      if (b.accountId === accountId) {
        // AI 추천 금액이 있으면 우선 적용, 없으면 기존 금액 유지
        const recommendedAmount = aiRecs[categoryId];
        return { 
          ...b, 
          categoryId, 
          amount: recommendedAmount !== undefined ? Number(recommendedAmount) : b.amount 
        };
      }
      return b;
    }));
  };

  const currentTotal = subAccounts.reduce((s, b) => s + b.amount, 0);
  const remaining = totalSalary - currentTotal;
  const isOver = currentTotal > totalSalary;
  // 모든 서브 통장이 카테고리를 선택했는지 확인
  const isAllCategoriesAssigned = subAccounts.every(acc => acc.categoryId !== undefined);
  const isValid = !isOver && !fetching && isAllCategoriesAssigned;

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
        budgetItems: subAccounts.map(item => ({
          mainCategoryId: item.categoryId!,
          accountId: item.accountId,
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
        내 주거래 통장을 제외한 서브 계좌들의 용도(카테고리)와<br />
        보낼 예산을 할당해 주세요.
        <br />
        예산 원천:{" "}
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
            {subAccounts.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-3xl border border-slate-100 mb-6">
                <p className="text-sm font-semibold text-slate-500 mb-2">분배할 서브 계좌가 없습니다.</p>
                <p className="text-[11px] text-slate-400">모든 예산은 주거래 통장에서 관리됩니다.</p>
              </div>
            ) : (
              subAccounts.map((item) => (
                <div
                  key={item.accountId}
                  className="p-5 bg-white border border-slate-100 rounded-3xl relative shadow-sm hover:border-primary/30 hover:shadow-md transition-all animate-in slide-in-from-right-2 duration-300"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      {getBankIcon(item.bankName)}
                      <h2 className="text-sm font-black text-slate-700">{item.bankName}</h2>
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md font-semibold truncate max-w-[80px]">
                        {item.accountName}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 focus-within:ring-2 focus-within:ring-primary/20 rounded-xl px-2 py-1 transition-all">
                      <input
                        type="text"
                        value={item.amount === 0 ? "" : item.amount.toLocaleString()}
                        onChange={(e) => updateAmount(item.accountId, e.target.value)}
                        className="w-24 text-right text-lg font-black text-primary bg-transparent outline-none placeholder:text-slate-200"
                        placeholder="0"
                      />
                      <span className="text-sm font-bold text-slate-400">원</span>
                    </div>
                  </div>

                  <div className="border-t border-slate-50 pt-3 flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-400">계좌 용도 (카테고리)</label>
                    <div className="relative group z-10">
                      <select
                        value={item.categoryId ?? ""}
                        onChange={(e) => updateCategoryMapping(item.accountId, Number(e.target.value))}
                        className="appearance-none bg-slate-50 border border-slate-100 text-slate-600 text-[11px] font-semibold rounded-xl pl-3 pr-8 py-2 outline-none focus:ring-2 focus:ring-primary/20 hover:bg-slate-100 transition-colors w-32 text-right cursor-pointer"
                      >
                        <option value="" disabled>용도 선택</option>
                        {CATEGORIES.map(cat => {
                          const isSelectedByOther = subAccounts.some(a => a.accountId !== item.accountId && a.categoryId === cat.id);
                          return (
                            <option key={cat.id} value={cat.id} disabled={isSelectedByOther}>
                              {cat.icon} {cat.name} {isSelectedByOther ? "(선택됨)" : ""}
                            </option>
                          );
                        })}
                      </select>
                      <ChevronDown className="w-3 h-3 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                </div>
              ))
            )}

            {/* 잔액 표시 */}
            {mainAccount && (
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
                    {`주거래 통장 (${mainAccount.bankName}) 남은 자금 : ${remaining.toLocaleString()}원`}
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
