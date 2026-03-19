import { useState } from "react";
import { Input } from "@/components/ui/input";
import SelectBottomSheet from "@/components/poco/common/SelectBottomSheet";
import BottomCTA from "@/components/common/BottomCTA";

interface OneWonAuthStepProps {
  onNext: () => void;
}

type AuthPhase = "request" | "verify";

const BANKS = ["하나은행", "KB국민은행", "카카오뱅크", "신한은행", "우리은행", "NH농협"];

export default function OneWonAuthStep({ onNext }: OneWonAuthStepProps) {
  const [phase, setPhase] = useState<AuthPhase>("request");
  
  // Phase 1: Request Transfer State
  const [bank, setBank] = useState<string>("");
  const [accountNum, setAccountNum] = useState<string>("");
  const [isBankSheetOpen, setIsBankSheetOpen] = useState(false);
  
  // Phase 2: Verify Code State
  const [authCode, setAuthCode] = useState<string>("");

  const handleRequestTransfer = () => {
    // 실제로는 API 호출해서 1원 송금을 진행
    setTimeout(() => {
      setPhase("verify");
    }, 500); // mock network delay
  };

  const handleVerifyCode = () => {
    if (authCode.length === 3) {
      onNext();
    }
  };

  if (phase === "request") {
    const isRequestValid = bank && accountNum.length >= 10;
    return (
      <div className="flex-1 flex flex-col px-6 pt-10 pb-6 relative h-full bg-background -mx-6">
        <h1 className="text-xl font-bold text-foreground mb-2">본인 확인을 위해<br/>1원을 보낼게요</h1>
        <p className="text-muted-foreground mb-8 text-sm">주거래 계좌 정보를 입력해주세요.</p>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">은행 선택</label>
            <button
              onClick={() => setIsBankSheetOpen(true)}
              className={`w-full h-14 rounded-xl px-4 text-left font-medium transition-colors ${bank ? 'bg-secondary text-foreground' : 'bg-secondary text-muted-foreground'}`}
            >
              {bank || "은행을 선택해주세요"}
            </button>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">계좌 번호</label>
            <Input 
              type="text"
              value={accountNum}
              onChange={(e) => setAccountNum(e.target.value.replace(/[^0-9]/g, ""))}
              placeholder="- 없이 계좌번호 입력"
              className="h-14 rounded-xl bg-secondary border-0 px-4 font-medium"
            />
          </div>
        </div>

        <BottomCTA onClick={handleRequestTransfer} disabled={!isRequestValid}>
          1원 송금하기
        </BottomCTA>

        {isBankSheetOpen && (
          <SelectBottomSheet
            title="은행 선택"
            items={BANKS}
            onSelect={(selected: string) => {
              setBank(selected);
              setIsBankSheetOpen(false);
            }}
            onClose={() => setIsBankSheetOpen(false)}
          />
        )}
      </div>
    );
  }

  // Phase "verify"
  return (
    <div className="flex-1 flex flex-col px-6 pt-10 pb-6 relative h-full bg-background -mx-6">
      <h1 className="text-xl font-bold text-foreground mb-2">1원을 보냈어요</h1>
      <div className="bg-secondary rounded-xl p-4 mb-8">
        <p className="text-sm text-foreground mb-1 leading-relaxed">
          <span className="font-bold">{bank}</span> 계좌의 거래내역에서<br/>
          입금자명 <span className="text-primary font-bold">ㅍㅋ123</span> 중 숫자 3자리를 입력해주세요.
        </p>
      </div>

      <div>
        <label className="text-sm font-medium text-foreground mb-2 block">인증번호 3자리</label>
        <Input 
          type="text"
          value={authCode}
          onChange={(e) => setAuthCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
          placeholder="예: 123"
          className="h-14 rounded-xl bg-secondary border-0 px-4 text-lg font-bold tracking-widest text-center"
        />
      </div>

      <BottomCTA onClick={handleVerifyCode} disabled={authCode.length !== 3}>
        인증 완료
      </BottomCTA>
    </div>
  );
}
