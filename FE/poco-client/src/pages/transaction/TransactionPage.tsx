import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { transactionService, type Transaction, type TransactionPage } from '@/services/transactionService';
import { ChevronLeft, Filter, TrendingUp, TrendingDown, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const txKindLabel = (kind: string) => {
  const map: Record<string, string> = {
    CHECK_CARD: '카드결제', ACCOUNT_TRANSFER: '이체',
    ACCOUNT_WITHDRAWAL: '출금', ACCOUNT_DEPOSIT: '입금',
  };
  return map[kind] ?? kind;
};

const CATEGORY_ICONS: Record<number, string> = {
  1: '🍱', 2: '🏠', 3: '🚗', 4: '🏢', 5: '💊', 6: '🎬', 7: '💰', 8: '🏦',
};

function groupByDate(txList: Transaction[]) {
  const groups: Record<string, Transaction[]> = {};
  txList.forEach((tx) => {
    const date = tx.transactionAt?.split('T')[0] ?? '';
    if (!groups[date]) groups[date] = [];
    groups[date].push(tx);
  });
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
}

export default function TransactionPage() {
  const navigate = useNavigate();
  const { userId } = useAuthStore();
  const [data, setData] = useState<TransactionPage | null>(null);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const [selectedMonth] = useState(today.getMonth() + 1);
  const yearMonth = `${today.getFullYear()}${String(selectedMonth).padStart(2, '0')}`;

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    transactionService.getTransactions(userId, { yearMonth, size: 50 })
      .then((res) => setData((res as any)?.data ?? res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [userId, yearMonth]);

  const transactions = data?.items ?? [];
  const grouped = groupByDate(transactions);
  const totalSpent = transactions
    .filter(t => t.transactionKind !== 'ACCOUNT_DEPOSIT')
    .reduce((s, t) => s + (t.transactionAmount ?? 0), 0);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* 헤더 */}
      <div className="flex items-center px-4 py-4 sticky top-0 bg-background/95 backdrop-blur-sm z-20 border-b border-slate-50">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-slate-50 rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="flex-1 text-center font-black text-[15px] mr-6">거래 내역</span>
        <button className="flex items-center gap-1 text-xs font-bold text-muted-foreground bg-slate-50 px-3 py-1.5 rounded-full">
          <Filter className="w-3 h-3" /> {selectedMonth}월
        </button>
      </div>

      {/* 이번달 소비 요약 */}
      <div className="px-5 py-4 bg-white border-b border-slate-50">
        <p className="text-[11px] font-bold text-muted-foreground mb-0.5">{selectedMonth}월 총 지출</p>
        <p className="text-2xl font-black text-foreground">{totalSpent.toLocaleString()}<span className="text-base font-bold text-muted-foreground ml-1">원</span></p>
      </div>

      <div className="flex-1 px-4 py-4">
        {loading ? (
          <div className="space-y-3">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="animate-pulse bg-slate-100 h-14 rounded-2xl" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Zap className="w-8 h-8 text-slate-200" />
            <p className="text-sm font-bold text-muted-foreground">{selectedMonth}월 거래 내역이 없습니다</p>
          </div>
        ) : (
          <div className="space-y-5">
            {grouped.map(([date, txs]) => (
              <div key={date}>
                <p className="text-[11px] font-black text-muted-foreground uppercase tracking-widest mb-2 px-1">
                  {new Date(date + 'T00:00:00').toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}
                </p>
                <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm divide-y divide-slate-50">
                  {txs.map((tx) => {
                    const isDeposit = tx.transactionKind === 'ACCOUNT_DEPOSIT';
                    const catIcon = tx.mainCategoryId ? CATEGORY_ICONS[tx.mainCategoryId] : null;
                    return (
                      <div key={tx.transactionId} className="flex items-center gap-3 px-4 py-3">
                        <div className="w-9 h-9 bg-slate-50 rounded-xl flex items-center justify-center shrink-0 text-sm">
                          {catIcon ?? (isDeposit
                            ? <TrendingUp className="w-4 h-4 text-emerald-500" />
                            : <TrendingDown className="w-4 h-4 text-slate-400" />)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] font-bold text-foreground truncate">
                            {tx.merchantName ?? txKindLabel(tx.transactionKind)}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {txKindLabel(tx.transactionKind)} · {tx.transactionAt?.split('T')[1]?.slice(0,5)}
                          </p>
                        </div>
                        <p className={`text-[13px] font-black shrink-0 ${isDeposit ? 'text-emerald-500' : 'text-foreground'}`}>
                          {isDeposit ? '+' : '-'}{tx.transactionAmount?.toLocaleString()}원
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
