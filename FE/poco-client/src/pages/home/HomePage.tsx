import { useEffect, useRef } from 'react';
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
import { fetchBurndownPrediction, type BurndownResponse, type CategoryBurndown } from '@/services/burndownService';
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

/* ── 롤링 넘버 자릿수 컬럼 ── */
function DigitColumn({ digit }: { digit: number }) {
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  return (
    <div className="relative h-[1em] overflow-hidden inline-flex flex-col items-center">
      <div
        className="transition-transform duration-[800ms] ease-[cubic-bezier(0,0,0.2,1)] flex flex-col"
        style={{ transform: `translateY(-${digit * 10}%)` }}
      >
        {digits.map((n) => (
          <span key={n} className="leading-[1em]">{n}</span>
        ))}
      </div>
    </div>
  );
}

/* ── 메인 롤링 넘버 컴포넌트 ── */
function RollingNumber({ value }: { value: number }) {
  const charArray = value.toLocaleString().split('');

  return (
    <span className="inline-flex items-baseline h-[1em] leading-none">
      {charArray.map((char, i) => {
        if (char === ',') {
          return <span key={i} className="leading-[1em] opacity-70">,</span>;
        }
        const digit = parseInt(char);
        if (isNaN(digit)) return <span key={i}>{char}</span>;
        return <DigitColumn key={i} digit={digit} />;
      })}
    </span>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  /** persist로 캐시된 dashboard 데이터 — 마운트 즉시 사용 가능 */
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
  const [burndownData, setBurndownData] = useState<BurndownResponse | null>(null);

  /** sync 중복 실행 방지 ref */
  const syncRef = useRef(false);

  useEffect(() => {
    if (syncRef.current) return; // StrictMode 이중 실행 방지
    syncRef.current = true;

    // 즉시 렌더링: persist 캐시가 있으면 사용자는 이미 기존 화면을 보고 있음
    // sync + dashboard 최신화 후 store가 업데이트되면 자동으로 화면 교체됨
    (async () => {
      try {
        // 1. MyData 싱크 (완료 대기 — 동기 유형 유지)
        await syncMyData();
      } catch (e) {
        console.warn('[Home] syncMyData failed:', e);
      }
      // 2. 싱크 완료 후 dashboard 최신화 → store 업데이트 → 화면 "샥" 교체
      fetchDashboard();
      
      // 3. AI 예산 소진 예측(burndown) 병렬 호출
      try {
        const today = new Date();
        const ym = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}`;
        const b = await fetchBurndownPrediction(ym);
        setBurndownData(b);
      } catch (e) {
        console.error('[Home] fetchBurndownPrediction error:', e);
      }

      // 4. PENDING 분배 제안 있으면 시트 자동 표시
      try {
        await fetchProposal();
        const p = useDistributionStore.getState().proposal;
        if (p) setShowDistribution(true);
      } catch (e) {
        console.error('[Home] fetchProposal error:', e);
      }
    })();

    // 급여일 정보
    fetchUserInfo().then((info) => {
      if (info?.salaryDay) setSalaryDay(info.salaryDay);
    });
  }, []);

  /* ── 애니메이션 테스트 기능 ── */
  const [testBalance, setTestBalance] = useState<number | null>(null);
  const handleTestRolling = () => {
    // 현재 잔액에서 ±500,000원 사이의 무작위 금액 생성
    const current = testBalance ?? dashboard?.mainAccount?.balance ?? 0;
    const randomShift = Math.floor(Math.random() * 1000000) - 500000;
    setTestBalance(Math.max(0, current + randomShift));
  };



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

  /* ── 에러 / 데이터 없음: 캐시도 없고 로딩도 끝난 경우만 표시 ── */
  if (!dashboard && !isLoading) {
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

  /* dashboard가 null이면 아직 캐시도 없고 로딩 중 — 이미 위에서 skeleton 처리됨 */
  if (!dashboard) return null;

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
          <p className="relative z-10 text-3xl font-black tracking-tight mb-6 flex items-baseline">
            <RollingNumber value={testBalance ?? dashboard.mainAccount.balance} />
            {/* <RollingNumber value={dashboard.mainAccount.balance} /> 원본 */}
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

      {/* ── 애니메이션 테스트 버튼 ── */}
      <button
        onClick={handleTestRolling}
        className="mx-0.5 py-2 px-4 rounded-xl bg-primary/5 text-[11px] font-black text-primary hover:bg-primary/10 transition-colors border border-primary/20 shadow-sm"
      >
        롤링 넘버 애니메이션 테스트(나중에 버튼 제거)
        {/* 관련된 로직도 제거 필요 */}
      </button>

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
              카테고리 예산 및 통장
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {dashboard.budgetChips.map((chip, i) => {
              const burndown = burndownData?.categories.find(c => c.categoryName === chip.categoryName);
              return (
                <BudgetChipCard
                  key={i}
                  chip={chip}
                  burndown={burndown}
                  onTransferClick={() => {
                  setTransferTarget({
                    accountId: chip.accountId ?? undefined,  // null이면 balance 표시 안 함
                    accountNo: chip.accountNo || dashboard.mainAccount?.accountNo || '',
                    bankName: chip.bankName || chip.categoryName + ' 통장',
                    defaultToAccountNo: dashboard.mainAccount?.accountNo || undefined,
                    defaultToBankName: dashboard.mainAccount?.bankName,
                  });
                }}
              />
              );
            })}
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
        onSuccess={async () => {
          try { await syncMyData(); } catch (e) { /* 실패해도 진행 */ }
          fetchDashboard();
        }}
      />
    </div>
  );
}

/* ── BE chip.color → 파도 색상 매핑 ── */
function chipColorToWater(hex: string): string {
  switch (hex) {
    case '#FF6B6B': return 'rgba(248, 113, 113, 0.35)';  // DANGER — 연빨강
    case '#FCC419': return 'rgba(251, 191, 36, 0.32)';   // CAUTION — 연주황
    default: return 'rgba(96, 165, 250, 0.28)';    // NORMAL — 연파랑 (원본)
  }
}

/* ── 서브 컴포넌트: 카테고리 예산 칩 ── */
function BudgetChipCard({ chip, burndown, onTransferClick }: { chip: DashboardBudgetChip; burndown?: CategoryBurndown; onTransferClick: () => void }) {
  const ratio = chip.budgetAmount > 0 ? chip.spentAmount / chip.budgetAmount : 0;
  const remaining = chip.budgetAmount - chip.spentAmount;
  const pct = Math.min(Math.round(ratio * 100), 100);

  // BE resolveChipColor()가 내려주는 chip.color(hex)를 파도 색상으로 변환
  // BE: #FF6B6B(DANGER ≥90%), #FCC419(CAUTION ≥70%), #51CF66(NORMAL)
  const waterColor = chipColorToWater(chip.color);
  return (
    <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm p-4 flex flex-col justify-between min-h-[130px]">

      {/* ── 물 레이어: SVG 한 장으로 파형 경계면 + 물 내부 통합 ── */}
      <div
        className="absolute bottom-0 left-0 w-full overflow-hidden transition-all duration-1000 ease-out"
        style={{ height: `${100 - pct}%` }}
      >
        {pct > 0 && pct < 100 ? (
          /* 파형이 물 표면 경계면 — SVG가 컨테이너 전체 높이를 채움 */
          <div className="absolute top-0 left-0 w-[200%] h-full animate-wave">
            <svg
              viewBox="0 0 200 100"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
              style={{ width: '100%', height: '100%', display: 'block' }}
            >
              <path
                d="M0 8 Q10 2 20 8 Q30 14 40 8 Q50 2 60 8 Q70 14 80 8 Q90 2 100 8 Q110 2 120 8 Q130 14 140 8 Q150 2 160 8 Q170 14 180 8 Q190 2 200 8 L200 100 L0 100 Z"
                fill={waterColor}
              />
            </svg>
          </div>
        ) : (
          /* 0% 또는 100% 극단 — 직사각형 물만 표시 */
          <div className="absolute inset-0" style={{ backgroundColor: waterColor }} />
        )}
      </div>

      {/* ── 콘텐츠 (z-10으로 물 위에 표시) ── */}
      <div className="relative z-10 group">
        <div className="flex justify-between items-start">
          <div className="max-w-[70%]">
            <p className="text-sm font-bold text-slate-700 truncate">{chip.categoryName}</p>
            {burndown && burndown.exhaustionDaysLeft !== null && burndown.riskLevel !== 'SAFE' && (
              <span className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-black tracking-tight leading-none ${burndown.riskLevel === 'DANGER' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                {burndown.exhaustionDaysLeft === 0 ? '초과' : `D-${burndown.exhaustionDaysLeft}`}
              </span>
            )}
          </div>
          <button
            onClick={onTransferClick}
            className="shrink-0 text-[10px] px-2 py-0.5 bg-slate-100/80 backdrop-blur-sm hover:bg-slate-200 rounded-md font-bold text-slate-500 transition-colors"
          >
            이체
          </button>
        </div>

        {/* Hover Tooltip (DANGER/WARNING 멘트) */}
        {burndown?.riskComment && (
          <div className="absolute top-10 left-0 w-[180%] max-w-[200px] z-50 opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 bg-slate-800 text-white p-2.5 rounded-xl shadow-lg pointer-events-none origin-top-left scale-95 group-hover:scale-100">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-xs">⚠️</span>
              <span className="text-[10px] font-bold text-white/90">소비 경고</span>
            </div>
            <p className="text-[11px] leading-snug text-white/80 break-keep">{burndown.riskComment}</p>
          </div>
        )}
      </div>

      <div className="relative z-10 mt-2">
        <p className="text-[10px] text-slate-400 mb-0.5">남은 예산</p>
        <p className="text-lg font-black text-slate-800">{remaining.toLocaleString()}원</p>
        <p className="text-[10px] text-slate-400 mt-1">
          {chip.spentAmount.toLocaleString()} / {chip.budgetAmount.toLocaleString()}원 · {pct}%
        </p>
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
