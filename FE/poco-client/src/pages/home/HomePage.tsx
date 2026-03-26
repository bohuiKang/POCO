import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PATHS } from '@/router/paths';
import { useDashboardStore } from '@/store/useDashboardStore';
import InstitutionIcon from '@/components/common/InstitutionIcon';
import {
  Wallet,
  TrendingDown,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
  PieChart,
  Receipt,
} from 'lucide-react';
import type {
  DashboardBudgetChip,
  DashboardTransaction,
} from '@/services/dashboardService';
import { fetchUserInfo, syncMyData } from '@/services/myService';
import { useState } from 'react';
import { useDistributionStore } from '@/store/useDistributionStore';
import { DistributionProposalSheet } from '@/components/poco/distribution/DistributionProposalSheet';
import TransferModal from '@/components/poco/transfer/TransferModal';

/* ── 위험도 뱃지 매핑 ── */
function riskBadge(level: 'DANGER' | 'CAUTION' | 'NORMAL' | undefined) {
  switch (level) {
    case 'DANGER':
      return { label: '과소비 위험', icon: AlertTriangle, bg: 'bg-red-50', text: 'text-red-600', bar: 'bg-red-500' };
    case 'CAUTION':
      return { label: '주의', icon: TrendingDown, bg: 'bg-amber-50', text: 'text-amber-600', bar: 'bg-amber-500' };
    default:
      return { label: '안전', icon: ShieldCheck, bg: 'bg-green-50', text: 'text-green-600', bar: 'bg-green-500' };
  }
}

/* ── 급여일 D-Day 계산 ── */
function calculateDDay(salaryDay: number): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let targetDate = new Date(now.getFullYear(), now.getMonth(), salaryDay);

  if (now.getDate() >= salaryDay) {
    targetDate = new Date(now.getFullYear(), now.getMonth() + 1, salaryDay);
  }

  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'D-Day';
  return `D-${diffDays}`;
}

export default function HomePage() {
  const navigate = useNavigate();
  const { dashboard, isLoading, error, fetchDashboard } = useDashboardStore();
  const [salaryDay, setSalaryDay] = useState<number | null>(null);
  const [showDistribution, setShowDistribution] = useState(false);
  const [transferTarget, setTransferTarget] = useState<{
    accountId?: number;
    accountNo?: string;
    bankName: string;
    defaultToAccountNo?: string;
    defaultToBankName?: string;
  } | null>(null);
  const { fetchProposal, proposal } = useDistributionStore();

  useEffect(() => {
    // 1. 백그라운드 MyData 싱크 (실패해도 진행)
    syncMyData()
      .catch((e) => { console.warn('[Home] syncMyData failed:', e); })
      .finally(async () => {
        console.log('[Home] syncMyData finally - fetching proposal');
        // 2. 싱크 완료 후 대시보드 최신화
        fetchDashboard();
        // 3. PENDING 분배 제안 있으면 시트 자동 표시
        try {
          await fetchProposal();
          const p = useDistributionStore.getState().proposal;
          console.log('[Home] proposal after fetch:', p);
          if (p) {
            console.log('[Home] setting showDistribution = true');
            setShowDistribution(true);
          }
        } catch (e) {
          console.error('[Home] fetchProposal error:', e);
        }
      });
    // 급여일 정보 가져오기
    fetchUserInfo().then((info) => {
      if (info?.salaryDay) setSalaryDay(info.salaryDay);
    });
  }, []);

  /* ── 시트는 dashboard 상태와 무관하게 렌더링 ── */
  const distributionSheet = showDistribution && proposal && (
    <DistributionProposalSheet onClose={() => setShowDistribution(false)} />
  );

  /* ── 로딩 ── */
  if (isLoading && !dashboard) {
    return (
      <>
        {distributionSheet}
        <div className="flex flex-col gap-4 p-5 animate-pulse">
          <div className="h-40 rounded-3xl bg-muted" />
          <div className="h-20 rounded-2xl bg-muted" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-28 rounded-2xl bg-muted" />
            <div className="h-28 rounded-2xl bg-muted" />
          </div>
        </div>
      </>
    );
  }

  /* ── 에러 / 데이터 없음 ── */
  if (error || !dashboard) {
    return (
      <>
        {distributionSheet}
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-8 text-center">
          <Wallet className="w-12 h-12 text-muted-foreground/40 mb-4" />
          <p className="text-sm font-bold text-muted-foreground">
            {error || '대시보드 데이터가 없습니다.'}
          </p>
          <button
            onClick={() => fetchDashboard()}
            className="mt-4 px-5 py-2.5 text-sm font-bold text-primary bg-primary/10 rounded-xl active:scale-95 transition-transform"
          >
            다시 시도
          </button>
        </div>
      </>
    );
  }

  const risk = riskBadge(dashboard.overspendingRiskLevel);
  const RiskIcon = risk.icon;
  const spentRatio =
    dashboard.currentMonthBudgetAmount > 0
      ? Math.min((dashboard.currentMonthSpentAmount / dashboard.currentMonthBudgetAmount) * 100, 100)
      : 0;

  return (
    <div className="flex flex-col gap-5 px-5 pt-6 pb-4">
      {/* ─── 주거래 계좌 카드 ─── */}
      {dashboard.mainAccount && (
        <section className="relative overflow-hidden rounded-3xl bg-primary p-6 text-white shadow-lg">
          <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10 flex items-center gap-4 mb-4">
            <InstitutionIcon
              type={dashboard.mainAccount.bankName.includes("증권") ? "invest" : "bank"}
              name={dashboard.mainAccount.bankName}
              size="w-11 h-11"
            />
            <div>
              <p className="text-xs font-bold text-white/60">주거래 계좌</p>
              <p className="text-sm font-bold text-white/80">{dashboard.mainAccount.bankName}</p>
            </div>
          </div>
          <p className="relative z-10 text-3xl font-black tracking-tight mb-6">
            {dashboard.mainAccount.balance.toLocaleString()}
            <span className="text-lg font-bold text-white/70 ml-0.5">원</span>
          </p>

          <div className="relative z-10 flex gap-2">
            <button
              onClick={() => navigate(PATHS.ACCOUNT.DETAIL(dashboard.mainAccount!.accountId))}
              className="flex-1 py-3 px-4 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-2xl text-sm font-bold transition-all active:scale-95"
            >
              내역 보기
            </button>
            <button
              onClick={() => setTransferTarget({
                accountId: dashboard.mainAccount!.accountId,
                accountNo: dashboard.mainAccount!.accountNo || '',
                bankName: dashboard.mainAccount!.bankName
              })}
              className="flex-1 py-3 px-4 bg-white text-primary rounded-2xl text-sm font-black shadow-sm transition-all active:scale-95"
            >
              이체하기
            </button>
          </div>
        </section>
      )}

      {/* ─── 예산 소진율 ─── */}
      <section className="rounded-2xl bg-white border border-slate-100 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg ${risk.bg}`}>
              <RiskIcon className={`w-3.5 h-3.5 ${risk.text}`} />
              <span className={`text-[11px] font-black ${risk.text}`}>
                {risk.label}
                {risk.label === '안전' && salaryDay && (
                  <span className="ml-1.5 opacity-70 font-bold border-l border-current pl-1.5">
                    급여일 {calculateDDay(salaryDay)}
                  </span>
                )}
              </span>
            </div>
          </div>
          <span className="text-xs font-bold text-muted-foreground">
            {Math.round(spentRatio)}% 사용
          </span>
        </div>

        {/* 프로그레스 바 */}
        <div className="h-3 rounded-full bg-slate-100 overflow-hidden mb-3">
          <div
            className={`h-full rounded-full transition-all duration-1000 ease-out ${risk.bar}`}
            style={{ width: `${spentRatio}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="font-bold text-foreground">
            {dashboard.currentMonthSpentAmount.toLocaleString()}원
            <span className="text-muted-foreground font-medium"> 사용</span>
          </span>
          <span className="font-bold text-muted-foreground">
            / {dashboard.currentMonthBudgetAmount.toLocaleString()}원
          </span>
        </div>

        {dashboard.remainingAmount != null && (
          <p className="mt-2 text-xs font-bold text-muted-foreground">
            남은 예산{' '}
            <span className={dashboard.remainingAmount >= 0 ? 'text-emerald-600' : 'text-red-500'}>
              {dashboard.remainingAmount.toLocaleString()}원
            </span>
          </p>
        )}
      </section>

      {/* ─── 카테고리 예산 칩 ─── */}
      {dashboard.budgetChips && dashboard.budgetChips.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3 px-0.5">
            <h2 className="text-[15px] font-black text-foreground flex items-center gap-1.5">
              <PieChart className="w-4 h-4 text-primary" />
              카테고리 예산 통장
            </h2>
            <button
              onClick={() => navigate(PATHS.BUDGET)}
              className="text-xs font-bold text-muted-foreground flex items-center gap-0.5 active:opacity-60"
            >
              전체 보기 <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {dashboard.budgetChips.map((chip, i) => (
              <BudgetChipCard 
                key={i} 
                chip={chip} 
                onTransferClick={() => {
                  setTransferTarget({
                    accountId: chip.accountId ?? dashboard.mainAccount?.accountId,
                    accountNo: chip.accountNo || dashboard.mainAccount?.accountNo || '',
                    bankName: chip.bankName || chip.categoryName + ' 통장',
                    defaultToAccountNo: dashboard.mainAccount?.accountNo || undefined,
                    defaultToBankName: dashboard.mainAccount?.bankName,
                  });
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* ─── 최근 거래 ─── */}
      {dashboard.recentTransactions && dashboard.recentTransactions.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3 px-0.5">
            <h2 className="text-[15px] font-black text-foreground flex items-center gap-1.5">
              <Receipt className="w-4 h-4 text-primary" />
              최근 거래
            </h2>
          </div>

          <div className="rounded-2xl bg-white border border-slate-100 divide-y divide-slate-50 shadow-sm overflow-hidden">
            {dashboard.recentTransactions.slice(0, 5).map((tx) => (
              <TransactionRow key={tx.transactionId} tx={tx} />
            ))}
          </div>
        </section>
      )}

      {/* ─── 리포트 바로가기 ─── */}
      <section className="mt-1">
        <button
          onClick={() => navigate(PATHS.REPORT)}
          className="w-full flex items-center justify-between p-5 rounded-2xl bg-primary/5 border border-primary/10 active:scale-[0.98] transition-transform group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="text-sm font-black text-foreground">이번 달 소비 리포트</p>
              <p className="text-[11px] font-bold text-muted-foreground">AI가 분석한 소비 패턴 확인하기</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
        </button>
      </section>

      {/* 분배 제안 시트 — 급여 감지 시 자동 팝업 */}
      {distributionSheet}

      {/* 실시간 계좌 이체 모달 */}
      <TransferModal
        isOpen={!!transferTarget}
        onClose={() => setTransferTarget(null)}
        fromAccountId={transferTarget?.accountId}
        fromAccountNo={transferTarget?.accountNo || ''}
        fromBankName={transferTarget?.bankName || ''}
        defaultToAccountNo={transferTarget?.defaultToAccountNo}
        defaultToBankName={transferTarget?.defaultToBankName}
        onSuccess={() => {
          fetchDashboard();
        }}
      />
    </div>
  );
}

/* ── 서브 컴포넌트: 카테고리 예산 칩 ── */
function BudgetChipCard({ chip, onTransferClick }: { chip: DashboardBudgetChip; onTransferClick: () => void }) {
  const ratio = chip.budgetAmount > 0 ? chip.spentAmount / chip.budgetAmount : 0;
  const remaining = chip.budgetAmount - chip.spentAmount;
  const pct = Math.round(ratio * 100);

  // 색상: BE에서 내려주는 color 사용, 없으면 비율 기반
  const bgColor = chip.color || (ratio >= 0.9 ? '#ef4444' : ratio >= 0.7 ? '#f59e0b' : '#10b981');

  return (
    <div
      className="relative overflow-hidden rounded-2xl p-4 text-white shadow-sm"
      style={{ backgroundColor: bgColor }}
    >
      <div className="flex justify-between items-start mb-3">
        <p className="text-sm font-bold truncate text-white/90">{chip.categoryName}</p>
        <button
          onClick={onTransferClick}
          className="ml-1 shrink-0 text-[10px] px-2 py-0.5 bg-white/20 hover:bg-white/30 rounded-md font-bold transition-colors shadow-sm"
        >
          이체
        </button>
      </div>
      <p className="text-[11px] text-white/60 mb-0.5">남은 예산</p>
      <p className="text-lg font-black">{remaining.toLocaleString()}원</p>
      <p className="text-[11px] text-white/50 mt-1">
        {chip.spentAmount.toLocaleString()} / {chip.budgetAmount.toLocaleString()}원 · {pct}%
      </p>

      {/* 하단 프로그레스 */}
      <div className="absolute bottom-0 left-0 w-full h-1.5 bg-white/15">
        <div
          className="h-full bg-white/40 transition-all duration-700"
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
    </div>
  );
}

/* ── 서브 컴포넌트: 최근 거래 행 ── */
function TransactionRow({ tx }: { tx: DashboardTransaction }) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5">
      <span className="text-sm font-bold text-foreground truncate max-w-[60%]">
        {tx.merchantName}
      </span>
      <span className="text-sm font-black text-foreground">
        -{tx.transactionAmount.toLocaleString()}원
      </span>
    </div>
  );
}
