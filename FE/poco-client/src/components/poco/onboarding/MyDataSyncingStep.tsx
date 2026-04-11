import { useEffect, useState, useRef } from "react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { onboardingService } from "@/services/onboardingService";
import { ONBOARDING_MESSAGES as MSG } from "@/constants/messages/onboarding";
import Lottie from "lottie-react";
import gatherInformLoading from "@/assets/animations/gather_inform_loading.json";

export const MyDataSyncingStep = () => {
  const { setStep, myDataPayload, setMyDataPayload } = useOnboardingStore();
  const [progress, setProgress] = useState(0);
  const [apiFinished, setApiFinished] = useState(false);
  const isConnecting = useRef(false); // 중복 호출 방지 가드

  // 1. 실제 마이데이터 연동 API 호출
  useEffect(() => {
    const connect = async () => {
      // 이미 진행 중이거나 페이로드가 없으면 중단
      if (isConnecting.current || !myDataPayload) {
        return;
      }

      // 로컬 변수에 페이로드 복제 후 즉시 플래그 세우기
      const payload = { ...myDataPayload };
      isConnecting.current = true;

      try {
        await onboardingService.connectMyData({
          ...payload,
          connectionType: "MY_DATA",
        });
        
        // 연동 성공 시 전역 데이터 비우기 및 API 완료 상태 전환
        setMyDataPayload(null);
        setApiFinished(true);
      } catch (e) {
        // 실패 시 플래그 초기화 및 이전 단계로 이동
        isConnecting.current = false;
        alert(MSG.ALERT.MYDATA_FAIL);
        setStep("MYDATA_CONNECTION");
      }
    };

    connect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. 시각적인 프로그레스 바 애니메이션
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + 2;
      });
    }, 60);

    return () => clearInterval(timer);
  }, []);

  // 3. API 완료 + 프로그레스 100% 두 조건이 모두 만족되면 다음 스텝으로
  useEffect(() => {
    if (progress >= 100 && apiFinished) {
      const timeout = setTimeout(() => {
        setStep("ACCOUNT_SELECTION");
      }, 400);
      return () => clearTimeout(timeout);
    }
  }, [progress, apiFinished, setStep]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 pt-10 pb-6 min-h-[100dvh] bg-background">
      <div className="w-full max-w-xs space-y-8 text-center">
        {/* Lottie 애니메이션 */}
        <div className="flex justify-center w-full px-6">
          <Lottie animationData={gatherInformLoading} loop className="w-full" />
        </div>

        <div className="space-y-3">
          <h1 className="text-xl font-bold text-foreground">
            금융 데이터를 불러오고 있습니다
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            계좌, 잔액, 거래내역을 안전하게
            <br />
            동기화하고 있어요.
          </p>
        </div>

        {/* 프로그레스 바 */}
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-8">
          <div
            className="h-full bg-primary transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs font-bold text-primary/40 uppercase tracking-widest">
          {progress}% Complete
        </p>
      </div>
    </div>
  );
};
