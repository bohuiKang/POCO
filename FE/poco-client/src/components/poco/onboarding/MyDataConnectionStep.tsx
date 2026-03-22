import { useState } from "react";
import { onboardingService } from "@/services/onboardingService";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ONBOARDING_MESSAGES as MSG } from "@/constants/messages/onboarding";
import { Check, ChevronRight } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

export const MyDataConnectionStep = () => {
  const { setStep } = useOnboardingStore();
  const [loading, setLoading] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);

  const handleConnectMyData = async () => {
    try {
      setLoading(true);
      await onboardingService.connectMyData({
        institutionCode: "ALL",
      });
      // 성공 알림 생략 후 자연스러운 전환
      setStep("BUDGET_SETUP");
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
          className="flex items-center gap-3 p-4 bg-secondary rounded-xl mb-4 cursor-pointer hover:opacity-90 active:scale-[0.99] transition-all"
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
          onClick={handleConnectMyData}
          disabled={!termsAgreed || loading}
        >
          {loading ? MSG.BTN.LOADING_CONNECT : MSG.BTN.MYDATA}
        </BottomCTA>
        <button
          className="mt-6 text-muted-foreground text-sm underline hover:text-foreground transition-colors"
          onClick={() => setStep("BUDGET_SETUP")}
          disabled={loading}
        >
          {MSG.BTN.SKIP}
        </button>
      </div>
    </div>
  );
};
