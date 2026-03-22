import { useState } from "react";
import { onboardingService } from "@/services/onboardingService";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ONBOARDING_MESSAGES as MSG } from "@/constants/messages/onboarding";
import BottomCTA from "@/components/common/BottomCTA";
import SelectBottomSheet from "@/components/common/SelectBottomSheet";

// 은행 코드(name)와 백엔드용 code 식별 매핑을 간소화 (프로토타입 수준)
const BANKS = [
  "004(국민은행)",
  "088(신한은행)",
  "020(우리은행)",
  "081(하나은행)",
  "090(카카오뱅크)",
  "011(농협은행)",
];

export const AccountVerificationStep = () => {
  const { identityVerificationId, tempUser, setBankAccountVerificationId, setStep } = useOnboardingStore();

  const [bankCode, setBankCode] = useState("");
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
    
    try {
      setLoading(true);
      const actualCode = bankCode.split("(")[0];
      const res = await onboardingService.requestBankAccountVerification({
        identityVerificationId,
        bankCode: actualCode,
        accountNo: accountNumber,
        accountHolderName: tempUser.name,
      });
      setLocalId(res.bankAccountVerificationId);
    } catch (e) {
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

  const isRequestValid = bankCode && accountNumber.length >= 10;
  const isVerifyValid = code.length === 4;

  return (
    <div className="flex-1 flex flex-col h-[100dvh] bg-background relative px-6">
      <div className="flex-1 px-6 pt-10 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-y-auto">
        {!verificationId ? (
          <>
            <h1 className="text-xl text-foreground mb-2 whitespace-pre-line">
              {MSG.TITLE.ACCOUNT}
            </h1>
            <p className="text-muted-foreground mb-8 text-sm">
              {MSG.DESC.ACCOUNT_REQ}
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  은행 선택
                </label>
                <button
                  onClick={() => setIsBankSheetOpen(true)}
                  className={`w-full h-14 rounded-xl px-4 text-left font-medium transition-colors border ${bankCode ? "bg-white border-primary text-foreground" : "bg-secondary border-transparent text-muted-foreground"}`}
                >
                  {bankCode || MSG.PLACEHOLDER.BANK_CODE}
                </button>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  계좌 번호
                </label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) =>
                    setAccountNumber(e.target.value.replace(/[^0-9]/g, ""))
                  }
                  placeholder={MSG.PLACEHOLDER.ACCOUNT_NUM}
                  className="w-full h-14 rounded-xl bg-secondary border border-transparent focus:border-primary focus:bg-white outline-none px-4 font-medium transition-colors"
                />
              </div>
            </div>

            {isBankSheetOpen && (
              <SelectBottomSheet
                title="은행 선택"
                items={BANKS}
                onSelect={(selected: string) => {
                  setBankCode(selected);
                  setIsBankSheetOpen(false);
                }}
                onClose={() => setIsBankSheetOpen(false)}
              />
            )}
          </>
        ) : (
          <div className="animate-in slide-in-from-right-4 fade-in duration-500">
            <h1 className="text-xl text-foreground mb-2">1원을 보냈어요</h1>
            <div className="bg-secondary/50 rounded-xl p-4 mb-8">
              <p className="text-sm text-foreground mb-1 leading-relaxed">
                <span className="">
                  {bankCode.split("(")[1]?.replace(")", "") || "선택하신"}
                </span>{" "}
                계좌의 거래내역에서
                <br />
                입금자명 <span className="text-primary ">POCO</span> 뒤 숫자
                4자리를 입력해주세요.
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                인증번호 4자리
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))
                }
                placeholder={MSG.PLACEHOLDER.CODE_4}
                className="w-full h-14 rounded-xl bg-secondary border border-transparent focus:border-primary focus:bg-white outline-none px-4 text-lg tracking-widest text-center transition-colors"
              />
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background to-transparent z-20">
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
