import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { authService } from "@/services/authService";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { ONBOARDING_MESSAGES as MSG } from "@/constants/messages/onboarding";
import BottomCTA from "@/components/common/BottomCTA";

export const SignupStep = () => {
  const { identityVerificationId, tempUser, setStep } = useOnboardingStore();
  const { setToken } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!identityVerificationId) {
      alert(MSG.ALERT.NO_AUTH);
      return;
    }

    try {
      setLoading(true);
      const res = await authService.signup({
        name: tempUser.name,
        phoneNumber: tempUser.phoneNumber,
        identityVerificationId,
      });

      if (res.accessToken) {
        setToken(res.accessToken);
      }
      setStep("ACCOUNT_VERIFICATION");
    } catch (e) {
      alert(MSG.ALERT.SIGNUP_FAIL);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-[100dvh] pt-24 pb-12 px-8 bg-slate-50/50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[50%] bg-primary/10 blur-[120px] rounded-full" />

      <div className="flex-1 flex flex-col justify-center text-center relative z-10 animate-in zoom-in-95 fade-in duration-700">
        <div className="w-24 h-24 rounded-[32px] bg-white shadow-2xl shadow-primary/10 flex items-center justify-center mx-auto mb-10 border border-slate-100/50">
          <div className="w-16 h-16 rounded-[24px] bg-green-500 flex items-center justify-center shadow-lg shadow-green-500/20">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>
        </div>

        <h1 className="text-3xl text-slate-900 mb-6 tracking-tight">
          {MSG.TITLE.SIGNUP}
        </h1>

        <p className="text-slate-500 text-base font-medium leading-relaxed max-w-[240px] mx-auto opacity-80 whitespace-pre-line">
          {MSG.DESC.SIGNUP}
        </p>
      </div>

      <div className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto p-6 bg-gradient-to-t from-slate-50 to-transparent z-20 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
        <BottomCTA onClick={handleSignup} disabled={loading}>
          {loading ? MSG.BTN.LOADING_SIGNUP : MSG.BTN.START}
        </BottomCTA>
      </div>
    </div>
  );
};
