import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import PinPad from '@/components/common/PinPad';
import Lottie from 'lottie-react';
import successCheck from '@/assets/animations/success_check.json';
import { transferService, type TransferRequest } from '@/services/transferService';
import { useAuthStore } from '@/store/useAuthStore';
import BottomCTA from '@/components/common/BottomCTA';
import { accountService } from '@/services/accountService';

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  fromAccountId?: number;
  fromAccountNo?: string;
  fromBankName: string;
  defaultToAccountNo?: string;
  defaultToBankName?: string;
  onSuccess: () => void;
}

type TransferStep = 'input' | 'pin' | 'processing' | 'success';

export default function TransferModal({
  isOpen, onClose, fromAccountId, fromAccountNo, fromBankName, defaultToAccountNo, defaultToBankName, onSuccess
}: TransferModalProps) {
  const { userId } = useAuthStore();
  const [step, setStep] = useState<TransferStep>('input');
  
  const [actualAccountNo, setActualAccountNo] = useState<string>('');
  const [balance, setBalance] = useState<number | null>(null);
  const [isLoadingAccount, setIsLoadingAccount] = useState<boolean>(false);
  const [toAccountNo, setToAccountNo] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [memo, setMemo] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // 닫힐 때 상태 초기화 및 실제 계좌번호 획득
  useEffect(() => {
    if (isOpen) {
      console.log('TransferModal Opened! fromAccountId:', fromAccountId, 'fromAccountNo:', fromAccountNo);
      setStep('input');
      setToAccountNo(defaultToAccountNo || '');
      setAmountStr('');
      setMemo('');
      setErrorMsg('');
      setBalance(null);

      // fromAccountId가 있으면 항상 getAccount() 호출 (잔액 포함)
      if (fromAccountId) {
        setIsLoadingAccount(!fromAccountNo); // 계좌번호도 없을 때만 로딩 표시
        accountService.getAccount(fromAccountId).then(acc => {
          console.log('Fetched account:', acc);
          if (acc) {
            if (!fromAccountNo) setActualAccountNo(acc.accountNo || '계좌번호 미등록');
            setBalance(acc.accountBalance ?? null);
          }
        }).catch(err => {
          console.error('Failed to fetch account', err);
          if (!fromAccountNo) setActualAccountNo('조회 실패');
        }).finally(() => {
          setIsLoadingAccount(false);
        });
      }
      if (fromAccountNo) {
        setActualAccountNo(fromAccountNo);
      }
      if (!fromAccountId && !fromAccountNo) {
        setActualAccountNo('계좌 정보 없음');
      }
    }
  }, [isOpen, fromAccountNo, fromAccountId]);

  if (!isOpen) return null;

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    setAmountStr(val);
  };

  const handleNext = () => {
    if (isLoadingAccount) { setErrorMsg('출금 계좌 정보를 불러오는 중입니다.'); return; }
    if (!actualAccountNo || actualAccountNo === '계좌번호 미등록' || actualAccountNo === '조회 실패') {
      setErrorMsg('출금 계좌번호 정보가 없어 이체할 수 없습니다.'); 
      return; 
    }
    if (!toAccountNo) { setErrorMsg('입금할 계좌번호를 입력해주세요.'); return; }
    if (!amountStr || Number(amountStr) <= 0) { setErrorMsg('이체 금액을 입력해주세요.'); return; }
    setErrorMsg('');
    setStep('pin');
  };

  const handlePinComplete = async (pin: string) => {
    if (!userId) return;
    setStep('processing');
    
    try {
      const req: TransferRequest = {
        fromAccountNo: actualAccountNo,
        toAccountNo,
        amount: Number(amountStr),
        memo,
        pin
      };
      
      await transferService.transfer(userId, req);
      setStep('success');
    } catch (e: any) {
      console.error(e);
      alert(e.response?.data?.message || '이체에 실패했습니다. 잔액 확인 및 핀 번호를 다시 확인해주세요.');
      setStep('input'); // 실패 시 다시 입력창으로 (또는 핀창으로)
    }
  };

  const handleSuccessClose = () => {
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-[430px] h-[85vh] sm:h-[80vh] bg-white rounded-t-[32px] sm:rounded-[32px] overflow-hidden flex flex-col shadow-2xl animate-in slide-in-from-bottom-full duration-300">
        
        {/* 헤더 */}
        <div className="flex items-center justify-between p-5 shrink-0 relative z-10">
          <div className="flex-1" />
          <h2 className="text-base font-black text-slate-800">이체하기</h2>
          <div className="flex-1 flex justify-end">
            {(step === 'input' || step === 'pin') && (
              <button onClick={onClose} className="p-2 bg-slate-100 rounded-full active:scale-95 transition-transform text-slate-500">
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* 1. 입력 단계 */}
        {step === 'input' && (
          <div className="flex-1 overflow-y-auto px-6 pb-24">
            <div className="mb-8">
              <p className="text-xs font-bold text-slate-400 mb-1">출금 계좌</p>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-black text-slate-700">{fromBankName}</span>
                  <span className="text-xs font-bold text-slate-500 tracking-wider">
                    {isLoadingAccount ? '계좌 정보 불러오는 중...' : actualAccountNo}
                  </span>
                </div>
                {balance !== null && (
                  <p className="text-right text-xs font-bold text-primary mt-1.5">
                    잔액 {balance.toLocaleString()}원
                  </p>
                )}
                {isLoadingAccount && (
                  <p className="text-right text-xs font-bold text-slate-400 mt-1.5">잔액 확인 중...</p>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">어디로 보낼까요?</label>
                {defaultToAccountNo ? (
                  <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 flex justify-between items-center">
                    <div>
                      <p className="text-[11px] font-bold text-primary/70 mb-0.5">{defaultToBankName || '주거래 계좌'}</p>
                      <p className="text-sm font-black text-slate-800 tracking-wider">{defaultToAccountNo}</p>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 bg-primary/10 text-primary font-black rounded-full">자동</span>
                  </div>
                ) : (
                  <input 
                    type="text" 
                    value={toAccountNo}
                    onChange={e => setToAccountNo(e.target.value)}
                    placeholder="계좌번호 입력 (예: 00112345678)"
                    className="w-full text-lg font-bold text-slate-800 placeholder:text-slate-300 border-b-2 border-slate-200 focus:border-primary outline-none py-2 transition-colors"
                  />
                )}
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">얼마나 보낼까요?</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={amountStr ? Number(amountStr).toLocaleString() : ''}
                    onChange={handleAmountChange}
                    placeholder="0"
                    className="w-full text-3xl font-black text-slate-800 placeholder:text-slate-200 border-b-2 border-slate-200 focus:border-primary outline-none py-2 transition-colors text-right pr-8"
                  />
                  <span className="absolute right-0 bottom-3 text-lg font-bold text-slate-400">원</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">받는 분 통장 표시 (선택)</label>
                <input 
                  type="text" 
                  value={memo}
                  onChange={e => setMemo(e.target.value)}
                  placeholder="미입력 시 내 이름"
                  maxLength={10}
                  className="w-full text-sm font-bold text-slate-800 placeholder:text-slate-300 border-b-2 border-slate-200 focus:border-primary outline-none py-2 transition-colors"
                />
              </div>
              
              {errorMsg && <p className="text-sm text-red-500 font-bold animate-in slide-in-from-top-2">{errorMsg}</p>}
            </div>

            <div className="absolute bottom-8 left-6 right-6">
              <BottomCTA onClick={handleNext} disabled={!toAccountNo || !amountStr}>
                다음
              </BottomCTA>
            </div>
          </div>
        )}

        {/* 2. PIN 입력 단계 */}
        {step === 'pin' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="bg-slate-50 px-6 py-4 flex flex-col justify-center items-center border-b border-slate-100 shrink-0">
               <p className="text-sm font-bold text-slate-500">이체 금액</p>
               <p className="text-2xl font-black text-slate-800">{Number(amountStr).toLocaleString()}원</p>
            </div>
            {/* overflow-y-auto: 모달 overflow-hidden에 의한 하단 키 잘림 방지 */}
            <div className="flex-1 overflow-y-auto">
                <PinPad mode="verify" compact onComplete={handlePinComplete} />
            </div>
          </div>
        )}

        {/* 3. 로딩 단계 */}
        {step === 'processing' && (
          <div className="flex-1 flex flex-col items-center justify-center pb-20">
             <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-6" />
             <h3 className="text-lg font-black text-slate-800 mb-2">안전하게 이체 중입니다...</h3>
             <p className="text-sm text-slate-400 font-bold">잠시만 기다려주세요</p>
          </div>
        )}

        {/* 4. 성공 단계 */}
        {step === 'success' && (
          <div className="flex-1 flex flex-col items-center justify-center pb-20 px-6 relative">
            <div className="absolute top-0 w-full h-1/2 bg-gradient-to-b from-emerald-50 to-transparent -z-10 blur-xl" />
            <div className="w-32 h-32 mb-6">
              <Lottie animationData={successCheck} loop={false} />
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-3 text-center">이체가 완료되었어요!</h3>
            <div className="bg-slate-50 rounded-2xl p-5 w-full space-y-3 border border-slate-100">
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-slate-400">받는 분</span>
                <span className="font-black text-slate-700">{toAccountNo}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-slate-400">보낸 금액</span>
                <span className="font-black text-primary text-lg">{Number(amountStr).toLocaleString()}원</span>
              </div>
            </div>
            <div className="absolute bottom-8 left-6 right-6">
              <BottomCTA onClick={handleSuccessClose}>
                확인
              </BottomCTA>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
