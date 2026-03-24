import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { dashboardService, type DashboardSummary } from '@/services/dashboardService';
import { PATHS } from '@/router/paths';
import {
  Bell, ChevronRight, Sparkles, TrendingUp, TrendingDown,
  Shield, AlertTriangle, AlertCircle, Wallet
} from 'lucide-react';

const CATEGORY_ICONS: Record<number, string> = {
  1: '🍱', 2: '🏠', 3: '🚗', 4: '🏢', 5: '💊', 6: '🎬', 7: '💰', 8: '🏦',
};
const CATEGORY_NAMES: Record<number, string> = {
  1: '식비', 2: '생활비', 3: '교통', 4: '고정지출', 5: '건강', 6: '여가', 7: '저축', 8: '기타',
};

const RISK_CONFIG = {
  SAFE:    { label: '안전', color: 'text-emerald-500', bg: 'bg-emerald-50', icon: Shield },
  CAUTION: { label: '주의', color: 'text-amber-500',   bg: 'bg-amber-50',   icon: AlertTriangle },
  WARNING: { label: '경고', color: 'text-orange-500',  bg: 'bg-orange-50',  icon: AlertCircle },
  DANGER:  { label: '위험', color: 'text-red-500',     bg: 'bg-red-50',     icon: AlertCircle },
};

const getBankIcon = (bankName: string) => {
  const n = (bankName ?? '').toLowerCase();
  if (n.includes('신한')) return '🔷';
  if (n.includes('kb') || n.includes('국민')) return '🟡';
  if (n.includes('하나')) return '🟢';
  if (n.includes('우리')) return '🔵';
  if (n.includes('농협')) return '💚';
  if (n.includes('카카오')) return '💛';
  if (n.includes('토스')) return '💙';
  return '🏦';
};

const txKindLabel = (kind: string) => {
  const map: Record<string, string> = {
    CHECK_CARD: '카드결제', ACCOUNT_TRANSFER: '이체',
    ACCOUNT_WITHDRAWAL: '출금', ACCOUNT_DEPOSIT: '입금',
  };
  return map[kind] ?? kind;
};

function SkeletonCard() {
  return (
    <div className="animate-pulse bg-slate-100 rounded-3xl h-36" />
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { userId } = useAuthStore();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    dashboardService.getDashboard(userId)
      .then((res) => setData((res as any)?.data ?? res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [userId]);

  const risk = RISK_CONFIG[data?.overspendingRiskLevel ?? 'SAFE'] ?? RISK_CONFIG['SAFE'];
  const RiskIcon = risk.icon;
  const usageRate = data && data.budgetAmount > 0
    ? Math.min((data.spentAmount / data.budgetAmount) * 100, 100)
    : 0;

  return (
    <div className="flex flex-col gap-5 pb-10 px-4 pt-4 min-h-screen bg-background">

      {/* 상단 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-muted-foreground">안녕하세요 👋</p>
          <h1 className="text-xl font-black text-foreground">POCO Dashboard</h1>
        </div>
        <button
          onClick={() => navigate(PATHS.NOTIFICATION)}
          className="relative w-10 h-10 flex items-center justify-center bg-white border border-slate-100 rounded-2xl shadow-sm"
        >
          <Bell className="w-5 h-5 text-slate-500" />
        </button>
      </div>

      {/* 주거래 계좌 카드 */}
      {loading ? <SkeletonCard /> : data?.mainAccount ? (
        <section className="bg-gradient-to-br from-primary to-primary/80 p-6 rounded-3xl shadow-2xl shadow-primary/25 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 -mr-8 -mt-8 rounded-full blur-2xl" />
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">{getBankIcon(data.mainAccount.bankName)}</span>
            <span className="text-xs font-bold text-white/70">{data.mainAccount.bankName}</span>
            <span className="text-[9px] font-black text-white/50 bg-white/10 px-1.5 py-0.5 rounded-full ml-auto">주거래</span>
          </div>
          <p className="text-xs text-white/60 mb-3 font-medium">{data.mainAccount.accountName} · {data.mainAccount.accountNo?.slice(-4)}</p>
          <p className="text-3xl font-black text-white tracking-tight">
            {data.mainAccount.accountBalance?.toLocaleString()}<span className="text-lg font-bold text-white/60 ml-1">원</span>
          </p>
        </section>
      ) : (
        <section className="bg-slate-50 border-2 border-dashed border-slate-200 p-6 rounded-3xl flex items-center justify-center gap-2 text-muted-foreground text-sm">
          <Wallet className="w-5 h-5" />연결된 주거래 계좌가 없습니다
        </section>
      )}

      {/* 예산 현황 */}
      {loading ? <SkeletonCard /> : (
        <section className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-black text-foreground">이번 달 예산</h2>
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black ${risk.bg} ${risk.color}`}>
              <RiskIcon className="w-3 h-3" />
              {risk.label}
            </div>
          </div>
          {/* 프로그레스 바 */}
          <div className="mb-3">
            <div className="flex justify-between text-[11px] font-bold text-muted-foreground mb-1.5">
              <span>지출 {data?.spentAmount?.toLocaleString() ?? 0}원</span>
              <span>예산 {data?.budgetAmount?.toLocaleString() ?? 0}원</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${usageRate > 85 ? 'bg-red-500' : usageRate > 60 ? 'bg-amber-400' : 'bg-primary'}`}
                style={{ width: `${usageRate}%` }}
              />
            </div>
            <p className="text-[10px] text-muted-foreground mt-1.5 font-medium text-right">
              잔여 <span className="font-black text-foreground">{data?.remainingAmount?.toLocaleString() ?? 0}원</span>
            </p>
          </div>

          {/* 카테고리 칩 */}
          {data?.budgetChips && data.budgetChips.length > 0 && (
            <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-50">
              {data.budgetChips.slice(0, 6).map((chip) => {
                const rate = chip.budgetAmount > 0 ? (chip.spentAmount / chip.budgetAmount) * 100 : 0;
                const isOver = rate > 100;
                return (
                  <div key={chip.mainCategoryId} className="bg-slate-50 rounded-2xl p-2.5 text-center">
                    <span className="text-lg">{CATEGORY_ICONS[chip.mainCategoryId] ?? '📦'}</span>
                    <p className="text-[9px] font-bold text-slate-400 mt-0.5 truncate">
                      {CATEGORY_NAMES[chip.mainCategoryId] ?? chip.categoryName}
                    </p>
                    <p className={`text-[10px] font-black ${isOver ? 'text-red-500' : 'text-foreground'}`}>
                      {Math.round(rate)}%
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 최근 거래 내역 */}
      {loading ? <SkeletonCard /> : data?.recentTransactions && data.recentTransactions.length > 0 && (
        <section className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-black text-foreground">최근 거래</h2>
            <button
              onClick={() => navigate(PATHS.TRANSACTION)}
              className="text-[10px] font-bold text-primary flex items-center gap-0.5"
            >
              전체보기 <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-2">
            {data.recentTransactions.map((tx) => {
              const isDeposit = tx.transactionKind === 'ACCOUNT_DEPOSIT';
              return (
                <div key={tx.transactionId} className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center">
                      {isDeposit
                        ? <TrendingUp className="w-4 h-4 text-emerald-500" />
                        : <TrendingDown className="w-4 h-4 text-slate-400" />}
                    </div>
                    <div>
                      <p className="text-[12px] font-bold text-foreground line-clamp-1">
                        {tx.merchantName ?? txKindLabel(tx.transactionKind)}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {new Date(tx.transactionAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <p className={`text-[13px] font-black ${isDeposit ? 'text-emerald-500' : 'text-foreground'}`}>
                    {isDeposit ? '+' : '-'}{tx.amount?.toLocaleString()}원
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 리포트 바로가기 배너 */}
      <button
        onClick={() => navigate(PATHS.REPORT)}
        className="w-full relative overflow-hidden bg-gradient-to-r from-slate-800 to-slate-700 p-5 rounded-3xl flex items-center justify-between active:scale-[0.98] transition-transform shadow-xl"
      >
        <div className="z-10">
          <div className="flex items-center gap-1.5 mb-1">
            <Sparkles className="w-3 h-3 text-white/60 fill-white/40" />
            <span className="text-[9px] font-black text-white/60 uppercase tracking-widest">AI Monthly Report</span>
          </div>
          <h3 className="text-[15px] font-black text-white leading-tight">
            이번 달 소비 리포트<br />확인하기
          </h3>
        </div>
        <ChevronRight className="w-5 h-5 text-white/40 z-10" />
        <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 -mr-6 -mt-6 rounded-full blur-xl" />
      </button>
    </div>
  );
}
