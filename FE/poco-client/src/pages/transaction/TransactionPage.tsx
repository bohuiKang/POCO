import { useEffect, useState, useRef, useCallback } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { transactionService, type Transaction, type TransactionPage } from '@/services/transactionService';
import { getCategoryImage } from '@/lib/categoryUtils';
import { ChevronLeft, Zap, CreditCard, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const KIND_LABEL: Record<string, string> = {
  CHECK_CARD: '카드결제',
  WITHDRAWAL_TRANSFER: '출금이체',
  DEPOSIT_TRANSFER: '입금이체',
  ACCOUNT_TRANSFER: '이체',
  ACCOUNT_WITHDRAWAL: '출금',
  ACCOUNT_DEPOSIT: '입금',
};

/** 거래 타이틀: 카드결제면 가맹점명, 이체면 메모, 없으면 종류 한글 */
const txTitle = (tx: Transaction): string =>
  tx.merchantName ||
  (tx.transactionSummary && tx.transactionSummary !== '-' ? tx.transactionSummary : null) ||
  KIND_LABEL[tx.transactionKind] ||
  tx.transactionKind;

/** 입금 계열 여부 */
const isCredit = (kind: string) =>
  kind === 'ACCOUNT_DEPOSIT' || kind === 'DEPOSIT_TRANSFER';

function groupByDate(txList: Transaction[]) {
  const sortedTrans = [...txList].sort((a, b) => {
    const da = a.transactionAt || '';
    const db = b.transactionAt || '';
    return db.localeCompare(da);
  });
  const groups: Record<string, Transaction[]> = {};
  sortedTrans.forEach((tx) => {
    const date = tx.transactionAt?.split('T')[0] ?? '';
    if (!groups[date]) groups[date] = [];
    groups[date].push(tx);
  });
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
}

export default function TransactionPage() {
  const navigate = useNavigate();
  const { userId } = useAuthStore();
  
  const [items, setItems] = useState<Transaction[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const observerTarget = useRef<HTMLDivElement>(null);

  const fetchTransactions = useCallback(async (pageNum: number) => {
    if (!userId) return;
    try {
      if (pageNum === 0) setInitialLoading(true);
      else setLoadingMore(true);

      const res = await transactionService.getTransactions(userId, pageNum);
      setItems(prev => {
        if (pageNum === 0) return res.items;
        const newItems = [...prev, ...res.items];
        // 중복 제거 방어 코드
        return Array.from(new Map(newItems.map(item => [item.transactionId, item])).values());
      });
      setHasMore(res.page < res.totalPages - 1);
    } catch (err) {
      console.error(err);
      if (pageNum === 0) setItems([]);
      setHasMore(false);
    } finally {
      if (pageNum === 0) setInitialLoading(false);
      else setLoadingMore(false);
    }
  }, [userId]);

  useEffect(() => {
    setPage(0);
    setHasMore(true);
    fetchTransactions(0);
  }, [fetchTransactions]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !initialLoading) {
          setPage(prev => {
            const next = prev + 1;
            fetchTransactions(next);
            return next;
          });
        }
      },
      { threshold: 0.1 }
    );
    
    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }
    
    return () => observer.disconnect();
  }, [hasMore, loadingMore, initialLoading, fetchTransactions]);

  const grouped = groupByDate(items);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* 헤더 */}
      <div className="flex items-center px-4 py-4 sticky top-0 bg-background/95 backdrop-blur-sm z-20 border-b border-slate-50">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-slate-50 rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="flex-1 text-center font-black text-[15px] mr-6">거래 내역</span>
      </div>

      <div className="flex-1 px-4 py-4">
        {initialLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="animate-pulse bg-slate-100 h-14 rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Zap className="w-8 h-8 text-slate-200" />
            <p className="text-sm font-bold text-muted-foreground">최근 거래 내역이 없습니다</p>
          </div>
        ) : (
          <div className="space-y-5">
            {grouped.map(([date, txs]) => (
              <div key={date}>
                <p className="text-[11px] font-black text-muted-foreground uppercase tracking-widest mb-2 px-1">
                  {new Date(date + 'T00:00:00').toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}
                </p>
                <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden divide-y divide-slate-50">
                  {txs.map((tx) => {
                    const credit = isCredit(tx.transactionKind);
                    const imgPath = tx.mainCategoryId ? getCategoryImage(tx.mainCategoryId) : null;
                    const catIcon = imgPath ? <img src={imgPath} alt="category" className="w-9 h-9 drop-shadow-sm shrink-0" /> : null;
                    const kindIcon = tx.transactionKind === 'CHECK_CARD'
                      ? <CreditCard className="w-4 h-4 text-primary" />
                      : credit
                        ? <ArrowDownLeft className="w-4 h-4 text-emerald-500" />
                        : <ArrowUpRight className="w-4 h-4 text-slate-400" />;
                    return (
                      <div key={tx.transactionId} className={`flex items-center gap-3 px-4 py-3 ${!tx.reflectedInSpending ? 'opacity-60 grayscale' : ''}`}>
                        {catIcon ? (
                          catIcon
                        ) : (
                          <div className="w-9 h-9 bg-slate-50 rounded-xl flex items-center justify-center shrink-0 text-sm">
                            {kindIcon}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <p className="text-[12px] font-bold text-foreground truncate">
                              {txTitle(tx)}
                            </p>
                            {!tx.reflectedInSpending && (
                              <span className="px-1.5 py-[2px] bg-slate-100 text-slate-500 text-[9px] font-bold rounded-sm tracking-tight leading-none">지출 제외</span>
                            )}
                          </div>
                          <p className="text-[10px] text-muted-foreground">
                            {KIND_LABEL[tx.transactionKind] ?? tx.transactionKind} · {tx.transactionAt?.split('T')[1]?.slice(0, 5)}
                          </p>
                        </div>
                        <p className={`text-[13px] font-black shrink-0 ${!tx.reflectedInSpending ? 'text-slate-400 line-through decoration-slate-300' : credit ? 'text-emerald-500' : 'text-foreground'}`}>
                          {credit ? '+' : '-'}{tx.transactionAmount?.toLocaleString()}원
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            
            {hasMore && (
              <div ref={observerTarget} className="h-10 flex items-center justify-center">
                {loadingMore && <span className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
