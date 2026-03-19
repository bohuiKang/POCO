import { useState, useEffect } from "react";
import { User } from "lucide-react";
import { Input } from "@/components/ui/input";
import BottomCTA from "@/components/common/BottomCTA";
import SelectBottomSheet from "@/components/poco/common/SelectBottomSheet";

interface ProfileStepProps {
  initialProfile?: { name: string; birthDate: string; phone: string };
  onNext: (profile: { name: string; birthDate: string; phone: string }) => void;
}

const TELECOMS = ["SKT", "KT", "LG U+", "SKT 알뜰폰", "KT 알뜰폰", "LG U+ 알뜰폰"];

export default function ProfileStep({ initialProfile, onNext }: ProfileStepProps) {
  const [profile, setProfile] = useState(initialProfile || { name: "", birthDate: "", phone: "" });
  const [telecom, setTelecom] = useState("");
  const [isTelecomSheetOpen, setIsTelecomSheetOpen] = useState(false);
  
  const [authCode, setAuthCode] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    if (isCodeSent && timeLeft > 0 && !isVerified) {
      timer = window.setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0) {
      setIsCodeSent(false);
    }
    return () => window.clearInterval(timer);
  }, [isCodeSent, timeLeft, isVerified]);

  const handleSendCode = () => {
    setIsCodeSent(true);
    setTimeLeft(180);
    alert("인증번호 123456이 발송되었습니다.");
  };

  const handleVerify = () => {
    if (authCode === "123456") {
      setIsVerified(true);
      alert("인증이 완료되었습니다.");
    } else {
      alert("인증번호가 일치하지 않습니다.");
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const canSendCode = profile.name.trim() !== "" && profile.birthDate.length >= 6 && profile.phone.length > 9 && telecom !== "";
  const isFormValid = isVerified;

  return (
    <div className="flex-1 flex flex-col pt-10 pb-6 h-full relative overflow-y-auto overflow-x-hidden">
      <div className="flex justify-center mb-6 shrink-0">
        <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center">
          <User className="w-10 h-10 text-muted-foreground" />
        </div>
      </div>
      <h1 className="text-xl font-bold text-foreground mb-6 text-center shrink-0">
        반가워요! 정보를 입력해주세요
      </h1>
      
      <div className="space-y-4 mb-auto">
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-2 block">이름</label>
          <Input
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            placeholder="이름을 입력해주세요"
            className="h-14 rounded-xl bg-secondary border-0 text-base font-medium px-4"
            disabled={isVerified}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">생년월일</label>
            <Input
              value={profile.birthDate}
              onChange={(e) => setProfile({ ...profile, birthDate: e.target.value.replace(/[^0-9]/g, "").slice(0, 8) })}
              placeholder="예: 990101"
              maxLength={8}
              className="h-14 rounded-xl bg-secondary border-0 text-base font-medium px-4"
              disabled={isVerified}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">통신사</label>
            <button
              disabled={isVerified}
              onClick={() => setIsTelecomSheetOpen(true)}
              className={`w-full h-14 rounded-xl px-4 text-left font-medium transition-colors ${telecom ? 'bg-secondary text-foreground' : 'bg-secondary text-muted-foreground'}`}
            >
              {telecom || "선택"}
            </button>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-muted-foreground mb-2 block">휴대폰 번호</label>
          <div className="flex gap-2">
            <Input
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value.replace(/[^0-9]/g, "") })}
              placeholder="- 없이 번호 입력"
              className="flex-1 h-14 rounded-xl bg-secondary border-0 text-base font-medium px-4"
              disabled={isVerified}
            />
            <button 
              onClick={handleSendCode} 
              disabled={!canSendCode || isVerified}
              className="h-14 px-4 bg-primary text-primary-foreground font-bold rounded-xl whitespace-nowrap disabled:opacity-50"
            >
              {isCodeSent ? "재전송" : "인증 요청"}
            </button>
          </div>
        </div>

        {isCodeSent && !isVerified && (
          <div className="pt-2 animate-in fade-in slide-in-from-top-2">
            <label className="text-sm font-medium text-muted-foreground mb-2 block">인증번호</label>
            <div className="flex gap-2 relative">
              <Input
                value={authCode}
                onChange={(e) => setAuthCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
                placeholder="6자리 숫자"
                maxLength={6}
                className="flex-1 h-14 rounded-xl bg-secondary border-0 text-base font-medium px-4 pr-16"
              />
              <span className="absolute right-[88px] top-1/2 -translate-y-1/2 text-sm font-bold text-destructive">
                {formatTime(timeLeft)}
              </span>
              <button 
                onClick={handleVerify}
                disabled={authCode.length !== 6}
                className="h-14 bg-secondary text-foreground px-5 rounded-xl font-bold disabled:opacity-50"
              >
                확인
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6">
        <BottomCTA onClick={() => onNext(profile)} disabled={!isFormValid}>
          다음
        </BottomCTA>
      </div>

      {isTelecomSheetOpen && (
        <SelectBottomSheet
          title="통신사 선택"
          items={TELECOMS}
          onSelect={(selected: string) => {
            setTelecom(selected);
            setIsTelecomSheetOpen(false);
          }}
          onClose={() => setIsTelecomSheetOpen(false)}
        />
      )}
    </div>
  );
}
