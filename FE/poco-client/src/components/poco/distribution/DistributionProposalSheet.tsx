import { useState, useEffect } from 'react';
import { ArrowRight, Banknote, X, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react';
import { useDistributionStore } from '@/store/useDistributionStore';

interface Props {
  onClose: () => void;
}

export function DistributionProposalSheet({ onClose }: Props) {
  const { proposal, isExecuting, error, confirm, cancel, confirmResult } = useDistributionStore();
  const [step, setStep] = useState<0 | 1 | 2>(0); // 0: 스윕 제안, 1: 재분배 시트, 2: 결과 화면
  const [skipSweep, setSkipSweep] = useState(false);


  // isSweepItem 플래그 기반으로 분류 — categoryLabel 문자열에 의존하지 않는다.
  const sweepItem = proposal?.items.find((i) => i.isSweepItem);
  const normalItems = proposal?.items.filter((i) => !i.isSweepItem) ?? [];

  // #7 수정: 렌더 중 setState 제거 → useEffect로 이동
  useEffect(() => {
    if (step === 0 && proposal && !sweepItem) {
      setStep(1);
    }
  }, [step, proposal, sweepItem]);

  // confirm 완료되면 결과 화면으로 이동
  useEffect(() => {
    if (confirmResult) {
      setStep(2);
    }
  }, [confirmResult]);

  // 이체가 완료되어 proposal이 null이 되더라도 confirmResult가 있으면 언마운트 시키지 않음
  // 반드시 모든 Hook(useEffect 등)이 호출된 이후에 early return 수행해야 Rendered fewer hooks 에러가 안 생김
  if (!proposal && !confirmResult) return null;

  const handleConfirm = async (overrideSkipSweep?: boolean | React.MouseEvent) => {
    const skip = typeof overrideSkipSweep === 'boolean' ? overrideSkipSweep : skipSweep;
    await confirm(skip);
    // step 전환은 confirmResult useEffect가 처리
  };

  const handleSweepAccept = () => {
    if (normalItems.length === 0) {
      // 재분배할 항목이 없으면 시트를 건너뛰고 바로 스윕만 확정 실행
      handleConfirm(false);
      return;
    }
    setSkipSweep(false);
    setStep(1);
  };

  const handleSweepSkip = async () => {
    if (normalItems.length === 0) {
      // 재분배할 항목도 없는데 스윕마저 건너뛰면 할 일이 없으므로 즉시 종료
      await handleCancel();
      return;
    }
    setSkipSweep(true);
    setStep(1);
  };

  const handleCancel = async () => {
    await cancel();
    onClose();
  };

  const handleCloseWithSync = () => {
    onClose();
    // 이체가 단 1건이라도 진행되었다면 사용자 잔고 및 투자 계좌 연동 상태를
    // 최신화하기 위해 전체 화면 새로고침(Sync) 수행
    if (confirmResult) {
      window.location.reload();
    }
  };

  // ------ Step 2: 이체 결과 화면 ------
  if (step === 2 && confirmResult) {
    const hasFailed = confirmResult.failed > 0;
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center px-6">
        <div className="absolute inset-0 bg-black/40" onClick={handleCloseWithSync} />
        <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-300">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${hasFailed ? 'bg-amber-100 text-amber-500' : 'bg-emerald-100 text-emerald-500'}`}>
            {hasFailed
              ? <AlertCircle className="w-6 h-6" />
              : <CheckCircle className="w-6 h-6" />
            }
          </div>
          <h2 className="text-xl font-bold text-center text-slate-800 mb-2">
            {hasFailed ? '일부 이체가 완료됐어요' : '이체 완료!'}
          </h2>
          <p className="text-center text-slate-500 text-sm leading-relaxed mb-6">
            {hasFailed
              ? <>성공 <span className="font-bold text-emerald-600">{confirmResult.success}건</span> · 실패 <span className="font-bold text-rose-500">{confirmResult.failed}건</span><br/>잔액이 부족하거나 일시적인 오류일 수 있어요.</>
              : <>총 <span className="font-bold text-emerald-600">{confirmResult.success}건</span> 이체 완료!<br/>예산이 깔끔하게 정리됐어요 🎉</>
            }
          </p>
          <button
            onClick={handleCloseWithSync}
            className="w-full py-3.5 rounded-2xl font-bold text-white active:scale-95 transition-all"
            style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}
          >
            확인
          </button>
        </div>
      </div>
    );
  }

  // ------ Step 0: 스윕 제안 팝업 ------
  if (step === 0 && sweepItem) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center px-6">
        <div className="absolute inset-0 bg-black/40" onClick={handleSweepSkip} />
        <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-300">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-center text-slate-800 mb-2">
            월급이 들어왔어요! 🎉
          </h2>
          <p className="text-center text-slate-500 mb-6 text-sm leading-relaxed">
            이번 달 남은 돈, 굴려볼까요?<br />
            예산을 꽉 채우고 <span className="font-bold text-indigo-600 border-b border-indigo-200">
              {sweepItem.amount.toLocaleString()}원
            </span>이 남았어요!<br />
            이 돈을 <span className="font-bold text-slate-700">{sweepItem.bankName}</span>{
              (sweepItem.bankName.charCodeAt(sweepItem.bankName.length - 1) - 0xac00) % 28 > 0 ? "으로" : "로"
            } 쏙 빼둘까요?
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleSweepSkip}
              className="flex-1 py-3.5 rounded-2xl font-bold text-slate-500 bg-slate-100 active:scale-95 transition-all text-sm"
            >
              다음에 할게요
            </button>
            <button
              onClick={handleSweepAccept}
              className="flex-1 py-3.5 rounded-2xl font-bold text-white shadow-lg active:scale-95 transition-all text-sm"
              style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}
            >
              좋아요! 빼주세요
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ------ Step 1: 예산 재분배 시트 ------
  const displayItems = skipSweep ? normalItems : (proposal?.items ?? []);
  const totalDepositAmount = displayItems.reduce((acc, i) => i.amount > 0 ? acc + i.amount : acc, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      <div className="absolute inset-0 bg-black/40" onClick={handleCancel} />

      {/* 시트 */}
      <div
        className="relative w-full bg-white rounded-t-3xl pt-6 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300"
        style={{ paddingBottom: 'calc(112px + env(safe-area-inset-bottom))' }}
      >
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-5" />
        <button
          onClick={handleCancel}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
        >
          <X className="w-4 h-4 text-slate-500" />
        </button>

        <div className="px-6">
          <div className="mb-1 flex items-center gap-2">
            <Banknote className="w-5 h-5 text-indigo-500" />
            <h2 className="text-lg font-black text-slate-900">월급 기반 예산 재분배</h2>
          </div>
          <p className="text-sm text-slate-500 mb-5">
            월급이 들어왔어요! 목표 예산에 맞춰 총{' '}
            <span className="font-bold text-indigo-600">{totalDepositAmount.toLocaleString()}원</span>을 이동할게요.
          </p>

          <div className="space-y-3 mb-6 max-h-[45vh] overflow-y-auto no-scrollbar pb-2">
            {displayItems.map((item, idx) => {
              const isWithdrawal = item.amount < 0;
              const absAmount = Math.abs(item.amount);

              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between p-4 rounded-2xl ${item.isSweepItem ? 'bg-indigo-50 border border-indigo-100' : 'bg-slate-50'}`}
                >
                  <div>
                    <p className="text-sm font-bold text-slate-800">{item.accountName}</p>
                    <p className="text-xs text-slate-400">{item.bankName} · {item.categoryLabel}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ArrowRight
                      className={`w-3.5 h-3.5 ${isWithdrawal ? 'text-rose-400 rotate-180' : 'text-indigo-400'}`}
                    />
                    <span className={`text-sm font-black ${isWithdrawal ? 'text-rose-600' : 'text-indigo-600'}`}>
                      {absAmount.toLocaleString()}원 {isWithdrawal ? '가져오기' : '채우기'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {error && <p className="text-sm text-red-500 text-center mb-4">{error}</p>}

          <button
            onClick={handleConfirm}
            disabled={isExecuting}
            className="w-full h-14 rounded-2xl font-bold text-white flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}
          >
            {isExecuting ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              '확인하고 재분배 진행하기'
            )}
          </button>
          <button
            onClick={handleCancel}
            className="w-full h-12 mt-2 rounded-2xl font-semibold text-slate-500 text-sm active:scale-95 transition-all"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
}
