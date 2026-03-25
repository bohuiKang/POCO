import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCardRecommendationStore } from "@/store/useCardRecommendationStore";
import { ChevronLeft, Sparkles, AlertTriangle, CreditCard, CheckCircle2 } from "lucide-react";

export default function CardRecommendationPage() {
  const navigate = useNavigate();
  const { recommendations, isLoading, error, fetchRecommendations } = useCardRecommendationStore();

  useEffect(() => {
    fetchRecommendations();
    // 컴포넌트 진입 시 1번만 호출
  }, []);

  if (isLoading) {
    return <LoadingView />;
  }

  if (error) {
    return <ErrorView message={error} onRetry={() => fetchRecommendations()} />;
  }

  if (recommendations.length === 0) {
    return <ErrorView message="추천 카드가 없습니다. 소비 내역이 부족할 수 있습니다." onRetry={() => navigate(-1)} />;
  }

  const bestPick = recommendations[0];
  const others = recommendations.slice(1);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 relative pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 flex items-center px-4 h-14 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-slate-600 active:scale-95 transition-transform">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-[17px] font-black flex-1 text-center pr-8 mr-2">Smart Suggestion</h1>
      </header>

      <main className="flex-1 overflow-y-auto px-5 pt-6 pb-24">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary mb-3">
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-black tracking-wide uppercase">AI Report</span>
          </div>
          <h2 className="text-2xl font-black leading-tight text-slate-800">
            소비 패턴을 분석해보니,<br />
            <span className="text-primary">이 카드가 가장 유리해요!</span>
          </h2>
        </div>

        {/* Best Pick Card */}
        <section className="mb-10">
          <p className="text-sm font-black text-slate-400 mb-3 px-1">🏆 BEST PICK</p>
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />
            
            <div className="relative z-10 flex flex-col items-center mb-6">
              <div className="w-32 h-48 bg-slate-100 rounded-xl mb-4 overflow-hidden shadow-inner flex flex-col items-center justify-center">
                {bestPick.cardImageUrl ? (
                  <img src={bestPick.cardImageUrl} alt={bestPick.cardName} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center text-slate-400">
                    <CreditCard className="w-10 h-10 mb-2 opacity-50" />
                    <span className="text-xs font-bold">이미지 없음</span>
                  </div>
                )}
              </div>
              <p className="text-xs font-bold text-slate-500 mb-1">{bestPick.cardIssuer}</p>
              <h3 className="text-lg font-black text-center text-slate-800 leading-tight mb-2">
                {bestPick.cardName}
              </h3>
              
              <div className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-2xl flex items-center gap-2">
                <span className="text-xs font-bold">월 최대 절약 기대액</span>
                <span className="text-base font-black lg:text-lg">{Math.floor(bestPick.expectedBenefitAmount).toLocaleString()}원</span>
              </div>
            </div>

            <div className="relative z-10 bg-slate-50 rounded-2xl p-4">
              <p className="text-xs font-bold text-slate-500 mb-3 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> AI 추천 이유
              </p>
              <ul className="flex flex-col gap-2.5">
                {bestPick.recommendedReasons.map((reason, idx) => (
                  <li key={idx} className="flex gap-2.5 items-start">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm font-medium text-slate-700 leading-snug">{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Other Recommendations */}
        {others.length > 0 && (
          <section>
            <p className="text-sm font-black text-slate-400 mb-3 px-1">💡 이런 대안 카드도 있어요</p>
            <div className="flex flex-col gap-3">
              {others.map((card, idx) => (
                <div key={idx} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
                  <div className="w-14 h-20 bg-slate-100 rounded-lg shrink-0 overflow-hidden shadow-inner flex items-center justify-center">
                    {card.cardImageUrl ? (
                      <img src={card.cardImageUrl} alt={card.cardName} className="w-full h-full object-cover" />
                    ) : (
                      <CreditCard className="w-6 h-6 text-slate-300" />
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <p className="text-[10px] font-bold text-slate-400 mb-0.5">{card.cardIssuer}</p>
                    <h4 className="text-[15px] font-black text-slate-800 leading-tight mb-1.5">{card.cardName}</h4>
                    <p className="text-sm font-bold text-emerald-500">
                      절약 기대 {Math.floor(card.expectedBenefitAmount).toLocaleString()}원
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function LoadingView() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 px-6">
      <div className="relative flex items-center justify-center w-20 h-20 bg-white rounded-3xl shadow-lg border border-slate-100 mb-8 z-10">
        <Sparkles className="w-8 h-8 text-primary animate-pulse" />
        <div className="absolute inset-0 rounded-3xl border-2 border-primary/20 animate-ping" />
      </div>
      
      <h2 className="text-xl font-black text-slate-800 mb-2 text-center leading-tight">
        유저님의 소비 내역을<br />AI가 정밀하게 분석 중입니다
      </h2>
      <p className="text-sm font-bold text-slate-400 text-center mb-8">
        최대 1분이 소요될 수 있습니다.<br />조금만 기다려 주세요!
      </p>

      {/* 멋진 로딩 애니메이션 (Skeleton 느낌) */}
      <div className="w-full max-w-sm flex flex-col gap-4">
        <div className="h-40 w-full bg-slate-200 animate-pulse rounded-3xl" />
        <div className="h-20 w-full bg-slate-200 animate-pulse rounded-2xl opacity-70" />
        <div className="h-20 w-full bg-slate-200 animate-pulse rounded-2xl opacity-40" />
      </div>
    </div>
  );
}

function ErrorView({ message, onRetry }: { message: string, onRetry: () => void }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 px-6">
      <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-6">
        <AlertTriangle className="w-8 h-8 text-red-500" />
      </div>
      <h2 className="text-lg font-black text-slate-800 mb-2">분석에 실패했습니다</h2>
      <p className="text-sm font-medium text-slate-500 text-center mb-8 max-w-[280px]">
        {message}
      </p>
      
      <div className="flex gap-3 w-full max-w-[200px]">
        <button onClick={() => navigate(-1)} className="flex-1 py-3 px-4 rounded-xl bg-slate-200 text-slate-600 font-bold active:scale-95 transition-transform text-sm">
          뒤로
        </button>
        <button onClick={onRetry} className="flex-1 py-3 px-4 rounded-xl bg-primary text-white font-bold active:scale-95 transition-transform text-sm">
          다시시도
        </button>
      </div>
    </div>
  );
}
