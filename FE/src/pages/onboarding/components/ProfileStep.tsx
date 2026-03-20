import { useState, useEffect } from "react";
import { User } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import SelectBottomSheet from "@/components/poco/common/SelectBottomSheet";

interface ProfileStepProps {
  onNext: (profile: { name: string; birthDate: string; genderDigit: string; phone: string; carrier: string }) => void;
}

const TELECOMS = ["SKT", "KT", "LG U+", "SKT 알뜰폰", "KT 알뜰폰", "LG U+ 알뜰폰"];

export default function ProfileStep({ onNext }: ProfileStepProps) {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [genderDigit, setGenderDigit] = useState("");
  const [phone, setPhone] = useState("");
  const [carrier, setCarrier] = useState("");
  
  const [isTelecomSheetOpen, setIsTelecomSheetOpen] = useState(false);
  const [authCode, setAuthCode] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180);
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

  const canSendCode = name.trim() !== "" && birthDate.length === 6 && genderDigit.length === 1 && phone.length >= 10 && carrier !== "";
  const isFormValid = isVerified;

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50/50">
      <div className="flex-1 overflow-y-auto px-6 pt-12 pb-32">
        <header className="mb-10 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <User className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">반가워요!<br />정보를 입력해주세요</h1>
          <p className="mt-2 text-sm font-bold text-slate-400">본인 확인을 위해 정확한 정보를 입력해주세요.</p>
        </header>

        <div className="space-y-6">
          {/* Name Input */}
          <div className="space-y-2">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">이름</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="실명을 입력하세요"
              className="w-full h-14 px-5 bg-white rounded-2xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-base"
              disabled={isVerified}
            />
          </div>

          {/* Registration Number */}
          <div className="space-y-2">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">주민등록번호 앞 7자리</label>
            <div className="flex items-center gap-3">
              <input
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
                placeholder="990101"
                maxLength={6}
                className="flex-1 h-14 px-5 bg-white rounded-2xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-base tracking-[0.2em] text-center"
                disabled={isVerified}
              />
              <span className="text-slate-300 font-bold">-</span>
              <div className="flex items-center gap-2 flex-1">
                <input
                  value={genderDigit}
                  onChange={(e) => setGenderDigit(e.target.value.replace(/[^0-9]/g, "").slice(0, 1))}
                  placeholder="●"
                  maxLength={1}
                  className="w-14 h-14 bg-white rounded-2xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-base text-center"
                  disabled={isVerified}
                />
                <span className="text-slate-200 font-black text-lg tracking-widest">●●●●●●</span>
              </div>
            </div>
          </div>

          {/* Carrier & Phone */}
          <div className="space-y-2">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">휴대폰 번호</label>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setIsTelecomSheetOpen(true)}
                disabled={isVerified}
                className="w-full h-14 px-5 bg-white rounded-2xl border border-slate-200 flex items-center justify-between font-bold text-base"
              >
                <span className={carrier ? "text-slate-900" : "text-slate-300"}>{carrier || "통신사 선택"}</span>
                <div className="w-5 h-5 bg-slate-50 rounded-lg flex items-center justify-center">
                  <div className="border-t-2 border-r-2 border-slate-300 w-1.5 h-1.5 rotate-[135deg]" />
                </div>
              </button>
              
              <div className="flex gap-2">
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="휴대폰 번호 (- 제외)"
                  className="flex-1 h-14 px-5 bg-white rounded-2xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-base"
                  disabled={isVerified}
                />
                <button 
                  onClick={handleSendCode} 
                  disabled={!canSendCode || isVerified}
                  className="px-6 bg-slate-900 text-white font-black text-xs rounded-2xl disabled:opacity-30 active:scale-95 transition-all shadow-lg shadow-slate-900/10"
                >
                  {isCodeSent ? "재전송" : "인증요청"}
                </button>
              </div>
            </div>
          </div>

          {/* OTP Input */}
          {isCodeSent && !isVerified && (
            <div className="pt-2 animate-in slide-in-from-top-4 duration-500">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">인증번호 입력</label>
                <div className="relative">
                  <input
                    value={authCode}
                    onChange={(e) => setAuthCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
                    placeholder="인증번호 6자리"
                    maxLength={6}
                    className="w-full h-14 px-5 bg-white rounded-2xl border-2 border-primary/30 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-base"
                  />
                  <div className="absolute right-20 top-1/2 -translate-y-1/2 text-sm font-bold text-primary">
                    {formatTime(timeLeft)}
                  </div>
                  <button 
                    onClick={handleVerify}
                    className="absolute right-2 top-2 bottom-2 px-4 bg-primary text-white font-black text-xs rounded-xl active:scale-95 transition-all"
                  >
                    확인
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-slate-50 to-transparent z-20">
        <BottomCTA 
          onClick={() => onNext({ name, birthDate, genderDigit, phone, carrier })} 
          disabled={!isFormValid}
        >
          본인 확인 완료
        </BottomCTA>
      </div>

      {isTelecomSheetOpen && (
        <SelectBottomSheet
          title="통신사 선택"
          items={TELECOMS}
          onSelect={(selected: string) => {
            setCarrier(selected);
            setIsTelecomSheetOpen(false);
          }}
          onClose={() => setIsTelecomSheetOpen(false)}
        />
      )}
    </div>
  );
}
