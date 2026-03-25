import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { fetchDashboard, type DashboardData } from '@/services/dashboardService';
import { accountService, type AccountItem } from '@/services/accountService';
import { PATHS } from '@/router/paths';
import {
  Bell, ChevronRight, Sparkles, TrendingDown,
  ShieldCheck, AlertTriangle, AlertCircle, Wallet
} from 'lucide-react';

// 계좌명에서 카테고리 아이콘 매핑
const CATEGORY_ICON: Record<string, string> = {
  FOOD: '🍱', LIVING: '🏠', TRANSPORT: '🚗',
  FIXED: '🏢', HEALTH: '💊', LEISURE: '🎬',
  SAVING: '💰', MAIN: '🏦', 생활비: '🏠', 저축: '💰', 교통: '🚗',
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

/* ── 위험도 뱃지 매핑 ── */
function riskBadge(level: string | undefined) {
  switch (level) {
    case 'DANGER':
    case 'HIGH':
      return { label: '위험', icon: AlertCircle, bg: 'bg-red-50', text: 'text-red-500', bar: 'bg-red-500' };
    case 'WARNING':
      return { label: '경고', icon: AlertCircle, bg: 'bg-orange-50', text: 'text-orange-500', bar: 'bg-orange-400' };
    case 'CAUTION':
    case 'MEDIUM':
      return { label: '주의', icon: AlertTriangle, bg: 'bg-amber-50', text: 'text-amber-500', bar: 'bg-amber-400' };
    default:
      return { label: '안전', icon: ShieldCheck, bg: 'bg-emerald-50', text: 'text-emerald-500', bar: 'bg-emerald-400' };
  }
}

function SkeletonCard() {
  return <div className="animate-pulse bg-slate-100 rounded-3xl h-36" />;
}

export default function HomePage() {
  const navigate = useNavigate();
  const { userId } = useAuthStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [accounts, setAccounts] = useState<AccountItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    fetchDashboard()
      .then((res) => {
        setData(res);
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));

    accountService.getAccounts(userId)
      .then((list) => setAccounts(list))
      .catch((e) => {
        console.error(e);
        setAccounts([]);
      });
  }, [userId]);

  const risk = riskBadge(data?.overspendingRiskLevel);
  const RiskIcon = risk.icon;

  const spent = data?.currentMonthSpentAmount ?? 0;
  const budget = data?.currentMonthBudgetAmount ?? 0;
  const remaining = data?.remainingAmount ?? 0;
  const usageRate = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;

  // 메인 계좌 ID를 가져와서 하단 목록에서는 제외
  const subAccounts = accounts.filter(acc => {
    if (data?.mainAccount?.accountId) {
      return acc.id !== data.mainAccount.accountId;
    }
    if (acc.isMain === true || (acc as any).main === true) {
      return false;
    }
    if (data?.mainAccount) {
      return acc.bankName !== data.mainAccount.bankName || acc.accountBalance !== data.mainAccount.balance;
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-4 p-5 pb-24 bg-slate-50/50 min-h-screen">
      {/* 헤더 */}
      <header className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-xl font-black text-foreground tracking-tight">Poco</h1>
          <p className="text-[12px] font-bold text-muted-foreground mt-0.5">자산을 한 곳에서 관리하세요</p>
        </div>
        <button
          onClick={() => navigate(PATHS.NOTIFICATION)}
          className="w-10 h-10 rounded-full bg-white border border-slate-100 flex items-center justify-center shadow-sm relative active:scale-95 transition-transform"
        >
          <Bell className="w-5 h-5 text-slate-600" />
          <span className="absolute top-2.5 right-2.5 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
        </button>
      </header>

      {/* 주거래 통장 */}
      {loading ? <SkeletonCard /> : (
        <section
          onClick={() => {
            if (data?.mainAccount?.accountId) {
              navigate(PATHS.ACCOUNT.DETAIL(data.mainAccount.accountId.toString()));
            }
          }}
          className="relative overflow-hidden bg-primary rounded-3xl p-6 shadow-xl shadow-primary/20 text-white cursor-pointer active:scale-[0.98] transition-transform"
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="text-xl">{getBankIcon(data?.mainAccount?.bankName ?? '')}</span>
                <span className="text-[13px] font-bold text-white/90">
                  {data?.mainAccount?.bankName ?? '주거래 은행 설정 없음'}
                </span>
              </div>
              <div className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-black text-white border border-white/10">
                주거래
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-3xl font-black tracking-tight drop-shadow-sm">
                {data?.mainAccount?.balance?.toLocaleString() ?? 0}
                <span className="text-lg font-bold ml-1 text-white/80">원</span>
              </span>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/5 rounded-full blur-xl -ml-6 -mb-6" />
        </section>
      )}

      {/* 이번 달 예산 요약 */}
      {loading ? <SkeletonCard /> : (
        <section className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-black text-foreground">이번 달 예산</h2>
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-black ${risk.bg} ${risk.text}`}>
              <RiskIcon className="w-3.5 h-3.5" />
              {risk.label}
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-[12px] font-bold text-slate-500 mb-2">
              <span>지출 {spent.toLocaleString()}원</span>
              <span>예산 {budget.toLocaleString()}원</span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${risk.bar}`}
                style={{ width: `${usageRate}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-2 font-medium text-right">
              잔여 <span className="font-black text-foreground text-[13px]">{remaining.toLocaleString()}원</span>
            </p>
          </div>

          {/* 서브 계좌 목록 */}
          {subAccounts.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-50">
              {subAccounts.map((acc) => {
                const nameKey = acc.name?.replace(/계좌/g, '').trim().toUpperCase() || acc.bankName;
                return (
                  <div 
                    key={acc.id} 
                    className="bg-slate-50 hover:bg-slate-100 rounded-2xl p-3 cursor-pointer active:scale-[0.98] transition-all"
                    onClick={() => navigate(PATHS.ACCOUNT.DETAIL(acc.id.toString()))}
                  >
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className="text-base">{CATEGORY_ICON[nameKey] ?? getBankIcon(acc.bankName)}</span>
                      <span className="text-[11px] font-black text-slate-600 truncate">{acc.bankName}</span>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 truncate mb-1">{acc.name || '자유입출금'}</p>
                    <p className="text-[13px] font-black text-foreground">
                      {acc.accountBalance?.toLocaleString()}
                      <span className="text-[9px] font-bold text-slate-500 ml-0.5">원</span>
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 리포트 배너 */}
      <button
        onClick={() => navigate(PATHS.REPORT)}
        className="w-full relative overflow-hidden bg-gradient-to-r from-slate-900 to-slate-800 p-6 rounded-3xl flex items-center justify-between active:scale-[0.98] transition-all shadow-lg"
      >
        <div className="z-10 text-left">
          <div className="flex items-center gap-1.5 mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-white/50 fill-white/30" />
            <span className="text-[10px] font-black text-white/50 uppercase tracking-widest">AI Report</span>
          </div>
          <h3 className="text-base font-black text-white leading-tight">
            내 소비 패턴을 분석한<br />월간 리포트 보기
          </h3>
        </div>
        <ChevronRight className="w-6 h-6 text-white/30 z-10" />
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 -mr-10 -mt-10 rounded-full blur-2xl" />
      </button>

      {/* 최근 결제 내역 */}
      {!loading && data?.recentTransactions && data.recentTransactions.length > 0 && (
        <section className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-black text-foreground">최근 내역</h2>
            <button
              onClick={() => navigate(PATHS.TRANSACTION)}
              className="text-[11px] font-bold text-primary flex items-center gap-0.5"
            >
              전체보기 <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {data.recentTransactions.map((tx) => (
              <div key={tx.transactionId} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center shrink-0">
                    <TrendingDown className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-[13px] font-bold text-foreground line-clamp-1">
                    {tx.merchantName ?? '결제'}
                  </p>
                </div>
                <p className="text-[14px] font-black text-foreground">
                  -{tx.transactionAmount?.toLocaleString()}원
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
