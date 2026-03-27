import { ArrowRight, Banknote, X } from 'lucide-react';
import { useDistributionStore } from '@/store/useDistributionStore';

interface Props {
  onClose: () => void;
}

export function DistributionProposalSheet({ onClose }: Props) {
  const { proposal, isExecuting, error, confirm, cancel } = useDistributionStore();

  if (!proposal) return null;

  const totalAmount = proposal.items.reduce((s, i) => s + i.amount, 0);

  const handleConfirm = async () => {
    await confirm();
    onClose();
  };

  const handleCancel = async () => {
    await cancel();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      {/* 딤 배경 */}
      <div className="absolute inset-0 bg-black/40" onClick={handleCancel} />

      {/* 시트 */}
      <div className="relative w-full bg-white rounded-t-3xl pt-6 overflow-hidden animate-in slide-in-from-bottom-4 duration-300"
        style={{ paddingBottom: 'calc(112px + env(safe-area-inset-bottom))' }}
      >
        {/* 핸들 + 닫기 */}
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-5" />
        <button
          onClick={handleCancel}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
        >
          <X className="w-4 h-4 text-slate-500" />
        </button>

        <div className="px-6">
          {/* 헤더 */}
          <div className="mb-1 flex items-center gap-2">
            <Banknote className="w-5 h-5 text-indigo-500" />
            <h2 className="text-lg font-black text-slate-900">예산 분배 제안</h2>
          </div>
          <p className="text-sm text-slate-500 mb-5">
            월급 <span className="font-bold text-slate-700">{proposal.salaryAmount.toLocaleString()}원</span> 중{' '}
            <span className="font-bold text-indigo-600">{totalAmount.toLocaleString()}원</span>을 분배합니다.
          </p>

          {/* 항목 목록 */}
          <div className="space-y-3 mb-6">
            {proposal.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div>
                  <p className="text-sm font-bold text-slate-800">{item.accountName}</p>
                  <p className="text-xs text-slate-400">{item.bankName} · {item.categoryLabel}</p>
                </div>
                <div className="flex items-center gap-1">
                  <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-sm font-black text-indigo-600">
                    {item.amount.toLocaleString()}원
                  </span>
                </div>
              </div>
            ))}
          </div>

          {error && <p className="text-sm text-red-500 text-center mb-4">{error}</p>}

          {/* 잔액 부족 경고 */}
          {totalAmount > proposal.salaryAmount * 0.95 && (
            <p className="text-xs text-amber-600 bg-amber-50 rounded-xl px-4 py-2 mb-4">
              ⚠ 주거래 계좌 잔액이 부족할 경우 일부 이체가 실패할 수 있습니다.
            </p>
          )}

          {/* 버튼 */}
          <button
            onClick={handleConfirm}
            disabled={isExecuting}
            className="w-full h-14 rounded-2xl font-bold text-white flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}
          >
            {isExecuting ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              '이체 실행하기'
            )}
          </button>
          <button
            onClick={handleCancel}
            className="w-full h-12 mt-2 rounded-2xl font-semibold text-slate-500 text-sm"
          >
            나중에 할게요
          </button>
        </div>
      </div>
    </div>
  );
}
