import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { accountService, type AccountItem } from '@/services/accountService';
import { type TransactionPage } from '@/services/transactionService';
import { getCategoryImage } from '@/lib/categoryUtils';
import { ChevronLeft, Send, History, Zap, CreditCard, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import TransferModal from '@/components/poco/transfer/TransferModal';

const KIND_LABEL: Record<string, string> = {
  CHECK_CARD: '카드결제',
  WITHDRAWAL_TRANSFER: '출금이체',
  DEPOSIT_TRANSFER: '입금이체',
  ACCOUNT_TRANSFER: '이체',
  ACCOUNT_WITHDRAWAL: '출금',
  ACCOUNT_DEPOSIT: '입금',
};

const txTitle = (tx: { merchantName: string | null; transactionSummary: string | null; transactionKind: string }): string =>
  tx.merchantName ||
  (tx.transactionSummary && tx.transactionSummary !== '-' ? tx.transactionSummary : null) ||
  KIND_LABEL[tx.transactionKind] ||
  tx.transactionKind;

const isCredit = (kind: string) =>
  kind === 'ACCOUNT_DEPOSIT' || kind === 'DEPOSIT_TRANSFER';

// 계좌명 기반 아이콘 (HomePage 재사용)
const CATEGORY_ICON_MAP: Record<string, string> = {
  FOOD: '🍱', LIVING: '🏠', TRANSPORT: '🚗',
  FIXED: '🏢', HEALTH: '💊', LEISURE: '🎬',
  SAVING: '💰', MAIN: '🏦', 생활비: '🏠', 저축: '💰', 교통: '🚗',
};

function getBankIcon(bankName?: string) {
  if (!bankName) return '🏦';
  if (bankName.includes('신한')) return '🟦';
  if (bankName.includes('국민')) return '🪙';
  if (bankName.includes('우리')) return '🌐';
  if (bankName.includes('하나')) return '🟢';
  if (bankName.includes('농협')) return '🌾';
  if (bankName.includes('카카오')) return '🟡';
  return '🏦';
}

export default function AccountDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { userId } = useAuthStore();
  const [account, setAccount] = useState<AccountItem | null>(null);
  const [txData, setTxData] = useState<TransactionPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTransferModal, setShowTransferModal] = useState(false);

  useEffect(() => {
    if (!userId || !id) return;
    const loadData = async () => {
      setLoading(true);
      try {
        const acc = await accountService.getAccount(Number(id));
        setAccount(acc);
        const txs = await accountService.getAccountTransactions(Number(id), 0, 50);
        setTxData(txs);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [userId, id]);

  const handleTransfer = () => {
    setShowTransferModal(true);
  };

  const reloadTransactions = async () => {
    if (!id) return;
    try {
      const acc = await accountService.getAccount(Number(id));
      setAccount(acc);
      const txs = await accountService.getAccountTransactions(Number(id), 0, 50);
      setTxData(txs);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-[100dvh] bg-background px-4 py-4 space-y-4">
         <div className="animate-pulse bg-slate-100 h-10 w-24 rounded-2xl" />
         <div className="animate-pulse bg-slate-100 h-40 rounded-[28px]" />
         <div className="animate-pulse bg-slate-100 h-14 rounded-full" />
         <div className="animate-pulse bg-slate-100 h-64 rounded-3xl" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-background px-6">
        <p className="text-muted-foreground text-sm">계좌 정보를 찾을 수 없습니다.</p>
        <button onClick={() => navigate(-1)} className="mt-4 px-4 py-2 bg-slate-100 rounded-full text-sm font-bold">뒤로가기</button>
      </div>
    );
  }

  const nameKey = account.name?.replace(/계좌/g, '').trim().toUpperCase();
  const bankIcon = CATEGORY_ICON_MAP[nameKey] ?? getBankIcon(account.bankName);
  const transactions = [...(txData?.items ?? [])].sort((a, b) => {
    const da = a.transactionAt || '';
    const db = b.transactionAt || '';
    return db.localeCompare(da);
  });

  return (
    <div className="flex flex-col min-h-[100dvh] bg-slate-50 relative pb-10">
      {/* 헤더 */}
      <div className="flex items-center px-4 py-4 sticky top-0 bg-slate-50/95 backdrop-blur-sm z-20">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-slate-200/50 rounded-full transition-colors shrink-0">
          <ChevronLeft className="w-6 h-6 text-slate-700" />
        </button>
        <span className="flex-1 text-center font-black text-[15px] mr-6 text-slate-800">계좌 상세</span>
      </div>

      <div className="px-5 pt-2 pb-6">
        {/* 계좌 카드 */}
        <div className={`p-6 rounded-[32px] shadow-sm mb-4 relative overflow-hidden ${account.main ? 'bg-gradient-to-br from-primary to-primary/80 text-white' : 'bg-white border border-slate-100'}`}>
          {account.main && <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 -mr-8 -mt-8 rounded-full blur-2xl" />}
          
          <div className="flex items-center justify-between mb-8 relative z-10">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">{bankIcon}</span>
              <div>
                <p className={`text-[10px] font-bold ${account.main ? 'text-white/70' : 'text-slate-400'}`}>{account.bankName}</p>
                <p className={`text-sm font-black ${account.main ? 'text-white' : 'text-slate-800'}`}>{account.name}</p>
              </div>
            </div>
            {account.main && (
              <span className="text-[9px] font-black text-white/50 bg-white/10 px-2 py-0.5 rounded-full uppercase">주거래</span>
            )}
          </div>
          <div className="relative z-10 text-right">
            <p className={`text-[10px] font-bold tracking-widest mb-0.5 ${account.main ? 'text-white/50' : 'text-slate-400'}`}>
              {account.accountNo}
            </p>
            <div className="flex items-baseline justify-end gap-1">
              <h2 className={`text-[32px] font-black tracking-tight ${account.main ? 'text-white' : 'text-slate-800'}`}>
                {account.accountBalance?.toLocaleString()}
              </h2>
              <span className={`text-lg font-bold tracking-tighter ${account.main ? 'text-primary-foreground/80' : 'text-slate-500'}`}>원</span>
            </div>
          </div>
        </div>

        {/* 액션 버튼들 */}
        <div className="flex gap-3 mb-8">
          <button 
            onClick={handleTransfer}
            className="flex-1 bg-slate-800 hover:bg-slate-900 active:scale-[0.98] transition-all text-white font-bold py-4 rounded-[20px] flex items-center justify-center gap-2 shadow-sm"
          >
            <Send className="w-4 h-4" />
            이체하기
          </button>
        </div>

        {/* 거래 내역 */}
        <div>
          <div className="flex items-center gap-2 mb-4 px-1">
            <History className="w-4 h-4 text-slate-400" />
            <span className="font-bold text-sm text-slate-700">최근 거래 내역</span>
          </div>

          <div className="bg-white rounded-[28px] overflow-hidden shadow-sm border border-slate-100">
            {transactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <Zap className="w-8 h-8 text-slate-200" />
                <p className="text-xs font-bold text-muted-foreground">최근 거래 내역이 없습니다</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {transactions.map((tx) => {
                  const credit = isCredit(tx.transactionKind);
                  const imgPath = tx.mainCategoryId ? getCategoryImage(tx.mainCategoryId) : null;
                  const catIcon = imgPath ? <img src={imgPath} alt="category" className="w-10 h-10 shrink-0 drop-shadow-sm" /> : null;
                  const kindIcon = tx.transactionKind === 'CHECK_CARD'
                    ? <CreditCard className="w-4 h-4 text-primary" />
                    : credit
                      ? <ArrowDownLeft className="w-4 h-4 text-emerald-500" />
                      : <ArrowUpRight className="w-4 h-4 text-slate-400" />;
                  return (
                    <div key={tx.transactionId} className={`flex items-center gap-3 px-5 py-4 hover:bg-slate-50 transition-colors ${!tx.reflectedInSpending ? 'opacity-60 grayscale' : ''}`}>
                      {catIcon ? (
                        catIcon
                      ) : (
                        <div className="w-10 h-10 bg-slate-50/80 rounded-[14px] flex items-center justify-center shrink-0 text-base shadow-sm border border-slate-100/50">
                          {kindIcon}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <p className="text-[13px] font-black text-slate-800 truncate">
                            {txTitle(tx)}
                          </p>
                          {!tx.reflectedInSpending && (
                            <span className="px-1.5 py-[2px] bg-slate-200 text-slate-500 text-[9px] font-bold rounded-sm tracking-tight leading-none">지출 제외</span>
                          )}
                        </div>
                        <p className="text-[10px] font-bold text-slate-400">
                          {KIND_LABEL[tx.transactionKind] ?? tx.transactionKind} · {tx.transactionAt?.split('T')[1]?.slice(0,5)}
                        </p>
                      </div>
                      <p className={`text-[14px] font-black shrink-0 tracking-tight ${!tx.reflectedInSpending ? 'text-slate-400 line-through decoration-slate-300' : credit ? 'text-emerald-500' : 'text-slate-800'}`}>
                        {credit ? '+' : '-'}{tx.transactionAmount?.toLocaleString()}원
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {account && (
        <TransferModal
          isOpen={showTransferModal}
          onClose={() => setShowTransferModal(false)}
          fromAccountNo={account.accountNo}
          fromBankName={account.bankName}
          onSuccess={() => {
            reloadTransactions();
            setShowTransferModal(false);
          }}
        />
      )}
    </div>
  );
}
