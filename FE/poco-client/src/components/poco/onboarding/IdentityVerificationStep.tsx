import { useState, useEffect } from "react";
import { User } from "lucide-react";
import { authService } from "@/services/authService";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ONBOARDING_MESSAGES as MSG } from "@/constants/messages/onboarding";
import BottomCTA from "@/components/common/BottomCTA";
import { useAuthStore } from "@/store/useAuthStore";

export const IdentityVerificationStep = () => {
  const { setIdentityVerificationId, setTempUser, setStep } =
    useOnboardingStore();
  const { setToken } = useAuthStore();

  const [formData, setFormData] = useState({ name: "", phoneNumber: "" });
  const [verificationId, setLocalVerificationId] = useState<number | null>(
    null,
  );
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180);

  useEffect(() => {
    let timer: number | undefined;
    if (verificationId && timeLeft > 0) {
      timer = window.setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    }
    return () => window.clearInterval(timer);
  }, [verificationId, timeLeft]);

  const requestVerification = async () => {
    try {
      setLoading(true);
      const browserToken = localStorage.getItem("poco_browser_token") || undefined;

      const res = await authService.requestIdentityVerification({
        name: formData.name,
        // 하이픈 제거 후 전송
        phoneNumber: formData.phoneNumber.replace(/[^0-9]/g, ""),
        browserToken,
      });

      // 서버로부터 받은 토큰이 있다면 저장
      if (res.browserToken) {
        localStorage.setItem("poco_browser_token", res.browserToken);
      }

      // 본인인증 정보 및 유저 정보 로컬 스토어 저장 (계좌인증 단계에서 필요)
      setIdentityVerificationId(res.identityVerificationId);
      setTempUser(formData.name, formData.phoneNumber.replace(/[^0-9]/g, ""));

      // 1. 이미 가입된 유저이면서 신뢰 브라우저인 경우 (토큰이 온 경우) -> 본인인증 스킵
      if (res.accessToken) {
        setToken(res.accessToken);
        
        // 온보딩 상태에 따라 적절한 단계로 Resume (SMS 인증 생략)
        if (res.onboardingStatus === "COMPLETED") {
          setStep("COMPLETED");
        } else if (res.onboardingStatus === "SALARY_SET" || res.onboardingStatus === "BUDGET_PROPOSED") {
          setStep("BUDGET_SETUP");
        } else if (res.onboardingStatus === "MY_DATA_CONNECTED") {
          setStep("SALARY_SETUP"); // 마이데이터 연동 후에는 급여 설정으로
        } else if (res.onboardingStatus === "CERTIFICATE_ISSUED") {
          setStep("MYDATA_CONNECTION");
        } else {
          setStep("ACCOUNT_VERIFICATION");
        }
        return;
      }

      setLocalVerificationId(res.identityVerificationId);
      setTimeLeft(180);
    } catch (e) {
      console.error("[Identity Verification Error]", e);
      alert("인증 요청 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const submitCode = async () => {
    if (!verificationId) return;
    try {
      setLoading(true);
      const res = await authService.verifyIdentityCode(verificationId, {
        verificationCode: code,
      });

      // 본인인증 정보 및 유저 정보 로컬 스토어 저장 (계좌인증 단계에서 필요)
      setIdentityVerificationId(verificationId);
      setTempUser(formData.name, formData.phoneNumber.replace(/[^0-9]/g, ""));

      // 1. 이미 가입된 유저인 경우 (토큰이 온 경우) 즉시 로그인 처리 및 상태별 스텝 점프
      if (res.accessToken) {
        setToken(res.accessToken);
        
        // 온보딩 상태에 따라 적절한 단계로 Resume
        if (res.onboardingStatus === "COMPLETED") {
          setStep("COMPLETED");
        } else if (res.onboardingStatus === "SALARY_SET" || res.onboardingStatus === "BUDGET_PROPOSED") {
          setStep("BUDGET_SETUP");
        } else if (res.onboardingStatus === "MY_DATA_CONNECTED") {
          setStep("SALARY_SETUP"); // 마이데이터 연동 후에는 급여 설정으로
        } else if (res.onboardingStatus === "CERTIFICATE_ISSUED") {
          setStep("MYDATA_CONNECTION");
        } else {
          setStep("ACCOUNT_VERIFICATION");
        }
        return;
      }

      // 2. 신입 유저인 경우 회원가입 정보 입력 단계로 이동
      setStep("SIGNUP");
    } catch (e) {
      alert(MSG.ALERT.CODE_FAIL);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const formatPhoneNumber = (value: string) => {
    const numeric = value.replace(/[^0-9]/g, "");
    if (numeric.length <= 3) return numeric;
    if (numeric.length <= 7)
      return `${numeric.slice(0, 3)}-${numeric.slice(3)}`;
    return `${numeric.slice(0, 3)}-${numeric.slice(3, 7)}-${numeric.slice(7, 11)}`;
  };

  const isFormValid =
    formData.name.trim() !== "" &&
    formData.phoneNumber.replace(/[^0-9]/g, "").length >= 10;
  const isCodeValid = code.length === 6;

  return (
    <div className="flex-1 flex flex-col h-[100dvh] bg-background relative px-6">
      <div className="flex-1 overflow-y-auto pt-12 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <header className="mb-10 text-left">
          <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
            <User className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl text-slate-900 font-semibold tracking-tight">
            반가워요!
            <br />
            정보를 입력해주세요
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            본인 확인을 위해 정확한 정보를 입력해주세요.
          </p>
        </header>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[11px] text-slate-400 uppercase tracking-widest ml-1">
              이름
            </label>
            <input
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="실명을 입력하세요"
              className="w-full h-14 px-5 bg-white rounded-xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-base font-medium"
              disabled={!!verificationId}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] text-slate-400 uppercase tracking-widest ml-1">
              휴대폰 번호
            </label>
            <input
              value={formData.phoneNumber}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  phoneNumber: formatPhoneNumber(e.target.value),
                })
              }
              placeholder="휴대폰 번호 입력"
              maxLength={13}
              className="w-full h-14 px-5 bg-white rounded-xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-base font-medium"
              disabled={!!verificationId}
            />
          </div>

          {verificationId && (
            <div className="pt-2 animate-in slide-in-from-top-4 duration-500">
              <div className="space-y-2">
                <label className="text-[11px] text-slate-400 uppercase tracking-widest ml-1">
                  인증번호 입력
                </label>
                <div className="relative">
                  <input
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))
                    }
                    placeholder="인증번호 6자리"
                    maxLength={6}
                    className="w-full h-14 px-5 bg-white rounded-xl border-2 border-primary/30 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-base tracking-widest"
                  />
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 text-sm text-primary">
                    {formatTime(timeLeft)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background to-transparent z-20">
        {!verificationId ? (
          <BottomCTA
            onClick={requestVerification}
            disabled={!isFormValid || loading}
          >
            인증요청
          </BottomCTA>
        ) : (
          <BottomCTA onClick={submitCode} disabled={!isCodeValid || loading}>
            {MSG.BTN.CONFIRM}
          </BottomCTA>
        )}
      </div>
    </div>
  );
};
