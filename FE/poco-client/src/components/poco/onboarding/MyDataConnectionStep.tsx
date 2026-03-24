import { useState } from "react";
import { onboardingService } from "@/services/onboardingService";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ONBOARDING_MESSAGES as MSG } from "@/constants/messages/onboarding";
import { Check, CheckCircle2, ChevronRight, X } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import PinPad from "@/components/common/PinPad";

// B1: 약관 동의 → B2: 금융사 선택 → B3: PIN 입력
type InnerStep = "terms" | "institution" | "pin";

// 연동 가능한 금융사 (실제 fin 서버에 등록된 ID와 맞춰야 함)
const INSTITUTIONS = {
  banks: [
    { id: "shinhan", name: "신한", icon: "🏦" },
    { id: "kb", name: "국민", icon: "🏦" },
    { id: "woori", name: "우리", icon: "🏦" },
    { id: "hana", name: "하나", icon: "🏦" },
    { id: "nh", name: "농협", icon: "🏦" },
    { id: "kakao", name: "카카오", icon: "🏦" },
    { id: "toss", name: "토스", icon: "🏦" },
    { id: "ibk", name: "IBK", icon: "🏦" },
  ],
  cards: [
    { id: "hyundai-card", name: "현대", icon: "💳" },
    { id: "samsung-card", name: "삼성", icon: "💳" },
    { id: "shinhan-card", name: "신한", icon: "💳" },
    { id: "kb-card", name: "국민", icon: "💳" },
    { id: "lotte-card", name: "롯데", icon: "💳" },
    { id: "bc-card", name: "BC", icon: "💳" },
  ],
};

const ALL_IDS = [
  ...INSTITUTIONS.banks.map((i) => i.id),
  ...INSTITUTIONS.cards.map((i) => i.id),
];

export const MyDataConnectionStep = () => {
  const { setStep } = useOnboardingStore();
  const [loading, setLoading] = useState(false);
  const [innerStep, setInnerStep] = useState<InnerStep>("terms");

  // B1 state
  const [termsAgreed, setTermsAgreed] = useState(false);

  // B2 state
  const [selected, setSelected] = useState<string[]>([]);
  const isAllSelected = selected.length === ALL_IDS.length;

  const toggleAll = () =>
    setSelected(isAllSelected ? [] : [...ALL_IDS]);

  const toggleOne = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  // B3: PIN 입력 후 마이데이터 연동 API 호출
  const handleConnectMyData = async (pin: string) => {
    try {
      setLoading(true);
      setInnerStep("terms"); // 혹시 재시도 시 초기화
      await onboardingService.connectMyData({
        institutionIds: selected.length > 0 ? selected : ALL_IDS,
        pin,
        connectionType: "MY_DATA",
      });
      setStep("MYDATA_SYNCING");
    } catch {
      alert(MSG.ALERT.MYDATA_FAIL);
      setInnerStep("pin");
    } finally {
      setLoading(false);
    }
  };

  // ── B1: 약관 동의 화면 ──────────────────────────
  if (innerStep === "terms") {
    return (
      <div className="flex-1 flex flex-col h-[100dvh] bg-background relative px-6">
        <div className="flex-1 pt-10 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-y-auto">
          <h1 className="text-xl font-bold text-foreground mb-2 whitespace-pre-line">
            {MSG.TITLE.MYDATA}
          </h1>
          <p className="text-muted-foreground mb-8 text-sm whitespace-pre-line">
            {MSG.DESC.MYDATA}
          </p>

          {/* 전체 동의 */}
          <div
            onClick={() => setTermsAgreed(!termsAgreed)}
            className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-100 rounded-xl mb-4 cursor-pointer hover:opacity-90 active:scale-[0.99] transition-all"
          >
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center ${
                termsAgreed ? "bg-primary" : "bg-muted-foreground/30"
              }`}
            >
              {termsAgreed && <Check className="w-4 h-4 text-primary-foreground" />}
            </div>
            <span className="font-semibold text-foreground">전체 동의하기</span>
          </div>

          <div className="space-y-3">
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
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      termsAgreed ? "bg-primary" : "bg-muted-foreground/30"
                    }`}
                  >
                    {termsAgreed && <Check className="w-4 h-4 text-primary-foreground" />}
                  </div>
                  <span className="text-card-foreground text-sm font-medium">{title}</span>
                  <span className="text-xs text-primary bg-primary/10 px-1.5 py-0.5 rounded-md">
                    필수
                  </span>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent z-20">
          <BottomCTA
            onClick={() => setInnerStep("institution")}
            disabled={!termsAgreed}
          >
            {MSG.BTN.MYDATA}
          </BottomCTA>
        </div>
      </div>
    );
  }

  // ── B2: 금융사 선택 화면 ───────────────────────
  if (innerStep === "institution") {
    return (
      <div className="flex-1 flex flex-col h-[100dvh] bg-background relative px-5 pt-8">
        <div className="flex justify-between items-start mb-1">
          <h1 className="text-lg font-bold text-foreground">
            연동할 금융기관을
            <br />
            선택하세요
          </h1>
          <button
            onClick={toggleAll}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full transition-all ${
              isAllSelected
                ? "bg-primary text-white"
                : "bg-secondary text-muted-foreground"
            }`}
          >
            <CheckCircle2 className="w-3 h-3" />
            <span className="text-[10px] font-bold tracking-tight">전체 선택</span>
          </button>
        </div>
        <p className="text-muted-foreground mb-6 text-xs tracking-tight">
          거래 내역을 자동으로 동기화합니다.
        </p>

        <div className="flex-1 overflow-y-auto pr-1 pb-36">
          {/* 은행 */}
          <div className="mb-5">
            <h2 className="text-[9px] font-black text-slate-300 uppercase tracking-[0.15em] mb-2">
              Banks
            </h2>
            <div className="grid grid-cols-5 gap-1.5">
              {INSTITUTIONS.banks.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleOne(item.id)}
                  className={`relative flex flex-col items-center justify-center aspect-square rounded-xl border transition-all ${
                    selected.includes(item.id)
                      ? "bg-primary/5 border-primary shadow-sm"
                      : "bg-white border-slate-100 active:bg-slate-50"
                  }`}
                >
                  <span className="text-lg mb-0.5">{item.icon}</span>
                  <span
                    className={`text-[9px] font-bold truncate px-0.5 w-full text-center ${
                      selected.includes(item.id) ? "text-primary" : "text-slate-500"
                    }`}
                  >
                    {item.name}
                  </span>
                  {selected.includes(item.id) && (
                    <div className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-2 h-2 text-white stroke-[5]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* 카드 */}
          <div className="mb-5">
            <h2 className="text-[9px] font-black text-slate-300 uppercase tracking-[0.15em] mb-2">
              Cards
            </h2>
            <div className="grid grid-cols-5 gap-1.5">
              {INSTITUTIONS.cards.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleOne(item.id)}
                  className={`relative flex flex-col items-center justify-center aspect-square rounded-xl border transition-all ${
                    selected.includes(item.id)
                      ? "bg-primary/5 border-primary shadow-sm"
                      : "bg-white border-slate-100 active:bg-slate-50"
                  }`}
                >
                  <span className="text-lg mb-0.5">{item.icon}</span>
                  <span
                    className={`text-[9px] font-bold truncate px-0.5 w-full text-center ${
                      selected.includes(item.id) ? "text-primary" : "text-slate-500"
                    }`}
                  >
                    {item.name}
                  </span>
                  {selected.includes(item.id) && (
                    <div className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-2 h-2 text-white stroke-[5]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent z-20">
          <BottomCTA
            onClick={() => setInnerStep("pin")}
            disabled={selected.length === 0}
          >
            연동하기 ({selected.length}개 선택됨)
          </BottomCTA>
        </div>
      </div>
    );
  }

  // ── B3: PIN 입력 화면 ──────────────────────────
  return (
    <div className="fixed inset-0 z-50 bg-background animate-in slide-in-from-bottom duration-300 flex flex-col">
      <div className="flex items-center justify-between p-6 border-b border-border">
        <h2 className="text-lg font-bold">인증 PIN 입력</h2>
        <button onClick={() => setInnerStep("institution")} className="p-2">
          <X className="w-6 h-6" />
        </button>
      </div>
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex-1">
          <PinPad mode="verify" onComplete={handleConnectMyData} />
        </div>
      )}
    </div>
  );
};
