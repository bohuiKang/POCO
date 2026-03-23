import { useState } from "react";
import { onboardingService } from "@/services/onboardingService";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ONBOARDING_MESSAGES as MSG } from "@/constants/messages/onboarding";
import { Check, ChevronRight, X } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import PinPad from "@/components/common/PinPad";

export const MyDataConnectionStep = () => {
  const { setStep } = useOnboardingStore();
  const [loading, setLoading] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [isPinPadOpen, setIsPinPadOpen] = useState(false);

  const handleConnectMyData = async (pin: string) => {
    try {
      setLoading(true);
      setIsPinPadOpen(false);
      
      // 시뮬레이션을 위해 유효한 금융사 ID 목록을 전송 (실제로는 API 조회가 정석)
      await onboardingService.connectMyData({
        institutionIds: ["sh-bank", "kb-bank", "nh-bank"], 
        pin: pin,
        connectionType: "MY_DATA",
      });
      
      setStep("SALARY_SETUP"); // BUDGET_SETUP 이전에 소득 설정 단계가 있으므로 수정
    } catch (e) {
      alert(MSG.ALERT.MYDATA_FAIL);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-[100dvh] bg-background relative px-6">
      <div className="flex-1 pt-10 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-y-auto">
        <h1 className="text-xl text-foreground mb-2 whitespace-pre-line">
          {MSG.TITLE.MYDATA}
        </h1>
        <p className="text-muted-foreground mb-8 text-sm whitespace-pre-line">
          {MSG.DESC.MYDATA}
        </p>

        <div
          onClick={() => setTermsAgreed(!termsAgreed)}
          className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-100 rounded-xl mb-4 cursor-pointer hover:opacity-90 active:scale-[0.99] transition-all"
        >
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center ${termsAgreed ? "bg-primary" : "bg-muted-foreground/30"}`}
          >
            {termsAgreed && (
              <Check className="w-4 h-4 text-primary-foreground" />
            )}
          </div>
          <span className=" text-foreground">전체 동의하기</span>
        </div>

        <div className="space-y-3 mb-auto">
          {[
            "마이데이터 서비스 이용 동의",
            "오픈뱅킹 서비스 이용 동의",
            "개인정보 수집 및 이용 동의",
          ].map((title, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-4 bg-card border border-border rounded-xl cursor-pointer hover:border-primary transition-colors"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${termsAgreed ? "bg-primary" : "bg-muted-foreground/30"}`}
                >
                  {termsAgreed && (
                    <Check className="w-4 h-4 text-primary-foreground" />
                  )}
                </div>
                <span className="text-card-foreground text-sm font-medium">
                  {title}
                </span>
                <span className="text-xs text-primary bg-primary/10 px-1.5 py-0.5 rounded-md">
                  필수
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </div>
          ))}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent z-20 flex flex-col items-center">
        <BottomCTA
          onClick={() => setIsPinPadOpen(true)}
          disabled={!termsAgreed || loading}
        >
          {loading ? MSG.BTN.LOADING_CONNECT : MSG.BTN.MYDATA}
        </BottomCTA>
      </div>

      {/* PIN 입력을 위한 오버레이 */}
      {isPinPadOpen && (
        <div className="fixed inset-0 z-50 bg-background animate-in slide-in-from-bottom duration-300">
          <div className="flex items-center justify-between p-6 border-b border-border">
            <h2 className="text-lg font-bold">인증 PIN 입력</h2>
            <button onClick={() => setIsPinPadOpen(false)} className="p-2">
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="flex-1">
            <PinPad mode="verify" onComplete={handleConnectMyData} />
          </div>
        </div>
      )}
    </div>
  );
};
