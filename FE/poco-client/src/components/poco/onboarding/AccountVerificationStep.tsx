import { useState } from "react";
import { onboardingService } from "@/services/onboardingService";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ONBOARDING_MESSAGES as MSG } from "@/constants/messages/onboarding";
import BottomCTA from "@/components/common/BottomCTA";
import SelectBottomSheet from "@/components/common/SelectBottomSheet";
import InstitutionIcon from "@/components/common/InstitutionIcon";

// 은행 정보 데이터
const BANKS_DATA = [
  { code: "004", name: "국민은행" },
  { code: "088", name: "신한은행" },
  { code: "020", name: "우리은행" },
  { code: "081", name: "하나은행" },
  { code: "090", name: "카카오뱅크" },
  { code: "011", name: "농협은행" },
];

const BANK_NAMES = BANKS_DATA.map(b => b.name);

export const AccountVerificationStep = () => {
  const { identityVerificationId, tempUser, setBankAccountVerificationId, setStep } = useOnboardingStore();

  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [verificationId, setLocalId] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const [isBankSheetOpen, setIsBankSheetOpen] = useState(false);

  const requestVerification = async () => {
    if (!identityVerificationId) {
      alert("본인인증 정보가 없습니다. 다시 시도해주세요.");
      return;
    }

    setLoading(true);
    try {
      console.log("계좌 인증 요청 시도:", { identityVerificationId, bankName, accountNumber });
      const selectedBank = BANKS_DATA.find(b => b.name === bankName);
      if (!selectedBank) {
        alert("선택된 은행 정보가 올바르지 않습니다.");
        return;
      }

      const res = await onboardingService.requestBankAccountVerification({
        identityVerificationId,
        bankCode: selectedBank.code,
        accountNo: accountNumber,
        accountHolderName: tempUser?.name?.trim() || "본인",
      });

      console.log("계좌 인증 요청 성공:", res);
      setLocalId(res.bankAccountVerificationId);
      setBankAccountVerificationId(res.bankAccountVerificationId);
    } catch (e: any) {
      console.error("계좌 인증 요청 실패:", e);
      alert(MSG.ALERT.ACC_REQ_FAIL);
    } finally {
      setLoading(false);
    }
  };

  const submitCode = async () => {
    if (!verificationId) return;
    try {
      setLoading(true);
      await onboardingService.verifyBankAccountCode(verificationId, {
        verificationCode: code,
      });
      setBankAccountVerificationId(verificationId);
      setStep("PIN_SETUP");
    } catch (e) {
      alert(MSG.ALERT.ACC_FAIL);
    } finally {
      setLoading(false);
    }
  };

  const isRequestValid = bankName && accountNumber.length >= 10;
  const isVerifyValid = code.length === 4;

  const inputBaseClasses = "w-full h-14 px-5 bg-white rounded-xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-base font-medium";

  return (
    <div className="flex-1 flex flex-col h-[100dvh] bg-background relative px-6">
      <div className="flex-1 overflow-y-auto pt-12 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {!verificationId ? (
          <>
            <header className="mb-10 text-left">
              <h1 className="text-2xl text-slate-900 font-semibold tracking-tight whitespace-pre-line">
                {MSG.TITLE.ACCOUNT}
              </h1>
              <p className="whitespace-pre-line mt-2 text-sm text-slate-400">
                {MSG.DESC.ACCOUNT_REQ}
              </p>
            </header>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] text-slate-400 uppercase tracking-widest ml-1">
                  은행 선택
                </label>
                <button
                  onClick={() => setIsBankSheetOpen(true)}
                  className={`${inputBaseClasses} flex items-center gap-3 text-left font-medium ${!bankName && "text-slate-400"}`}
                >
                  {bankName ? (
                    <>
                      <InstitutionIcon type="bank" name={bankName} size="w-8 h-8" />
                      <span>{bankName}</span>
                    </>
                  ) : (
                    MSG.PLACEHOLDER.BANK_CODE
                  )}
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] text-slate-400 uppercase tracking-widest ml-1">
                  계좌 번호
                </label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) =>
                    setAccountNumber(e.target.value.replace(/[^0-9]/g, ""))
                  }
                  placeholder={MSG.PLACEHOLDER.ACCOUNT_NUM}
                  className={inputBaseClasses}
                />
              </div>
            </div>

            {isBankSheetOpen && (
              <SelectBottomSheet
                title="은행 선택"
                items={BANK_NAMES}
                institutionType="bank"
                onSelect={(selected: string) => {
                  setBankName(selected);
                  setIsBankSheetOpen(false);
                }}
                onClose={() => setIsBankSheetOpen(false)}
              />
            )}
          </>
        ) : (
          <div className="animate-in slide-in-from-right-4 fade-in duration-500">
            <header className="mb-10 text-left">
              <h1 className="text-2xl text-slate-900 font-semibold tracking-tight">1원을 보냈어요</h1>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                <span className="text-primary font-semibold">{bankName}</span> 계좌의 거래내역에서<br />
                입금자명 <span className="text-primary font-bold">POCO</span> 뒤 숫자 4자리를 입력해주세요.
              </p>
            </header>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] text-slate-400 uppercase tracking-widest ml-1">
                  인증번호 4자리
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))
                  }
                  placeholder={MSG.PLACEHOLDER.CODE_4}
                  className={`${inputBaseClasses} text-lg tracking-widest text-center`}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto p-6 bg-gradient-to-t from-background to-transparent z-20">
        {!verificationId ? (
          <BottomCTA
            onClick={requestVerification}
            disabled={!isRequestValid || loading}
          >
            {MSG.BTN.SEND_1WON}
          </BottomCTA>
        ) : (
          <BottomCTA onClick={submitCode} disabled={!isVerifyValid || loading}>
            {MSG.BTN.OK}
          </BottomCTA>
        )}
      </div>
    </div>
  );
};
