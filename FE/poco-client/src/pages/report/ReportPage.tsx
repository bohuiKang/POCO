import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { reportService, type Report } from '@/services/reportService';
import { CreditCard, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PATHS } from '@/router/paths';

const CATEGORY_ICONS: Record<number, string> = {
  1: '🍱', 2: '🏠', 3: '🚗', 4: '🏢', 5: '💊', 6: '🎬', 7: '💰', 8: '🏦',
};
const CATEGORY_NAMES: Record<number, string> = {
  1: '식비', 2: '생활비', 3: '교통', 4: '고정지출', 5: '건강', 6: '여가', 7: '저축', 8: '기타',
};

const PALETTE = [
  '#6366f1','#8b5cf6','#ec4899','#f97316','#f59e0b','#10b981','#3b82f6','#06b6d4'
];

function DonutChart({ items }: { items: { ratio: number; color: string }[] }) {
  const size = 140;
  const cx = size / 2;
  const cy = size / 2;
  const r = 52;
  const strokeW = 22;
  const circumference = 2 * Math.PI * r;

  let cumulative = 0;
  const arcs = items.map((item) => {
    const dash = (item.ratio / 100) * circumference;
    const offset = circumference - cumulative * circumference / 100;
    cumulative += item.ratio;
    return { dash, offset, color: item.color };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f1f5f9" strokeWidth={strokeW} />
      {arcs.map((arc, i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none"
          stroke={arc.color} strokeWidth={strokeW}
          strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
          strokeDashoffset={arc.offset}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

export default function ReportPage() {
  const { userId } = useAuthStore();
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    reportService.getReports(userId)
      .then((res) => {
        const list = Array.isArray(res) ? res : ((res as any)?.data ?? []);
        setReports(list);
      })
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
  }, [userId]);

  const report = reports[selectedIdx];
  const items = report?.reportItems ?? [];
  const topItems = [...items].sort((a, b) => b.totalAmount - a.totalAmount).slice(0, 6);

  const donutData = topItems.map((item, i) => ({
    ...item,
    color: PALETTE[i % PALETTE.length],
  }));

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="animate-pulse font-bold text-primary text-sm">데이터를 분석 중입니다...</p>
    </div>
  );

  if (reports.length === 0) return (
    <div className="flex flex-col min-h-screen items-center justify-center gap-4 px-6">
      <Sparkles className="w-10 h-10 text-slate-300" />
      <p className="text-sm font-bold text-muted-foreground text-center">
        아직 생성된 리포트가 없습니다.<br />한 달이 지나면 자동으로 분석됩니다.
      </p>
    </div>
  );

  return (
    <div className="flex flex-col pb-10 min-h-screen bg-background">
      {/* 월 선택 탭 */}
      <div className="px-4 pt-4 flex gap-2 overflow-x-auto no-scrollbar">
        {reports.map((r, i) => (
          <button
            key={r.reportId}
            onClick={() => setSelectedIdx(i)}
            className={`shrink-0 px-4 py-2 rounded-full text-[11px] font-black transition-all ${
              i === selectedIdx ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-slate-100 text-muted-foreground'
            }`}
          >
            {r.yearMonth?.slice(0,4)}년 {parseInt(r.yearMonth?.slice(4))}월
          </button>
        ))}
      </div>

      {/* 헤더 요약 */}
      <div className="px-5 pt-6 pb-5">
        <p className="text-[11px] font-bold text-muted-foreground mb-1">
          {parseInt(report?.yearMonth?.slice(4) ?? '0')}월 총 지출
        </p>
        <p className="text-3xl font-black text-foreground">
          {report?.totalSpentAmount?.toLocaleString()}<span className="text-lg font-bold text-muted-foreground ml-1">원</span>
        </p>
        {report?.insightSummary && (
          <div className="mt-3 p-3 bg-primary/5 rounded-2xl border border-primary/10">
            <div className="flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 text-primary fill-primary/50 mt-0.5 shrink-0" />
              <p className="text-[11px] font-medium text-foreground leading-relaxed">{report.insightSummary}</p>
            </div>
          </div>
        )}
      </div>

      {/* 도넛 차트 */}
      {donutData.length > 0 && (
        <div className="px-5 mb-4">
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm">
            <h2 className="text-sm font-black text-foreground mb-4">카테고리별 지출</h2>
            <div className="flex items-center gap-6">
              <div className="relative shrink-0">
                <DonutChart items={donutData} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-[9px] font-bold text-muted-foreground">1위</p>
                    <p className="text-base">{CATEGORY_ICONS[topItems[0]?.mainCategoryId ?? 0] ?? '📦'}</p>
                  </div>
                </div>
              </div>
              <div className="flex-1 space-y-2">
                {donutData.map((item, i) => (
                  <div key={item.mainCategoryId ?? i} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background: item.color }} />
                    <span className="text-[10px] font-bold text-slate-500 flex-1 truncate">
                      {CATEGORY_NAMES[item.mainCategoryId] ?? item.categoryName}
                    </span>
                    <span className="text-[11px] font-black text-foreground">
                      {Math.round(item.ratio ?? 0)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 카테고리 상세 목록 */}
      <div className="px-5 mb-4">
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm">
          <h2 className="text-sm font-black text-foreground mb-3">상세 지출</h2>
          <div className="space-y-3">
            {topItems.map((item, i) => (
              <div key={item.mainCategoryId ?? i}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{CATEGORY_ICONS[item.mainCategoryId] ?? '📦'}</span>
                    <span className="text-[12px] font-bold text-foreground">
                      {CATEGORY_NAMES[item.mainCategoryId] ?? item.categoryName}
                    </span>
                  </div>
                  <span className="text-[12px] font-black text-foreground">
                    {item.totalAmount?.toLocaleString()}원
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${item.ratio ?? 0}%`, background: PALETTE[i % PALETTE.length] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 카드 추천 배너 */}
      <div className="px-5 mb-4">
        <button
          onClick={() => navigate(PATHS.CARD_RECOMMENDATION)}
          className="w-full relative overflow-hidden bg-primary p-6 rounded-3xl flex items-center justify-between active:scale-[0.98] transition-transform shadow-xl shadow-primary/25"
        >
          <div className="z-10">
            <div className="flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3 h-3 text-white/80 fill-white/50" />
              <span className="text-[9px] font-black text-white/70 uppercase tracking-widest">Smart Suggestion</span>
            </div>
            <h3 className="text-[15px] font-black text-white leading-tight">
              내 소비 성향에 딱 맞는<br />카드를 찾아드릴까요?
            </h3>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center z-10">
            <CreditCard className="w-6 h-6 text-white" />
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 -mr-10 -mt-10 rounded-full blur-2xl" />
        </button>
      </div>
    </div>
  );
}
