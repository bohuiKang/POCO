import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useCardRecommendationStore } from "@/store/useCardRecommendationStore";
import { ChevronLeft, AlertTriangle, ShoppingBag, Smartphone, Zap, Utensils, Car, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import Lottie from "lottie-react";
import loadingAnim from "@/assets/animations/loading.json";

export default function CardRecommendationPage() {
  const navigate = useNavigate();
  const { recommendations, isLoading, error, fetchRecommendations } = useCardRecommendationStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const scrollLeft = scrollRef.current.scrollLeft;
      const width = scrollRef.current.offsetWidth;
      const newIndex = Math.round(scrollLeft / width);
      if (newIndex !== activeIndex) {
        setActiveIndex(newIndex);
      }
    }
  };

  if (isLoading) {
    return <LoadingView />;
  }

  if (error) {
    return <ErrorView message={error} onRetry={() => fetchRecommendations()} />;
  }

  if (recommendations.length === 0) {
    return <ErrorView message="추천 카드가 없습니다. 소비 내역이 부족할 수 있습니다." onRetry={() => navigate(-1)} />;
  }

  return (
    <div className="flex flex-col min-h-[100dvh] bg-white relative overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-6 h-16 bg-white/80 backdrop-blur-md">
        <button 
          onClick={() => navigate(-1)} 
          className="w-10 h-10 -ml-2 flex items-center justify-center text-slate-800 active:scale-90 transition-all"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>

        {/* Pagination Dots */}
        <div className="flex gap-1.5 items-center">
           {recommendations.map((_, i) => (
             <div 
               key={i} 
               className={cn(
                 "h-1.5 transition-all duration-300 rounded-full",
                 i === activeIndex ? "w-6 bg-[#3182F6]" : "w-1.5 bg-slate-200"
               )} 
             />
           ))}
        </div>

        <div className="w-8" /> {/* Spacer to center dots */}
      </header>

      {/* Swipeable Main Section */}
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 flex overflow-x-auto snap-x snap-mandatory scrollbar-hide"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {recommendations.map((card, cardIdx) => (
          <main 
            key={cardIdx} 
            className="w-full shrink-0 snap-center px-6 pb-12 pt-4 flex flex-col animate-in fade-in duration-500 overflow-y-auto"
          >
            {/* Vertical Card Display */}
            <div className="flex justify-center mb-10">
               <div className="w-[180px] aspect-[1/1.58] bg-slate-900 rounded-[1.2rem] shadow-2xl relative overflow-hidden group border border-slate-100 transition-transform duration-500">
                  {card.cardImageUrl ? (
                    <img src={card.cardImageUrl} alt={card.cardName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#E21010] to-[#FF4545] text-white p-6">
                       <div className="text-2xl font-black mb-1 italic tracking-tighter">
                         {cardIdx === 0 ? "BEST PICK" : `CHALLENGE ${cardIdx}`}
                       </div>
                       <div className="w-8 h-10 bg-white/20 rounded-md mb-auto mt-4" />
                       <div className="mt-auto self-end flex flex-col items-end gap-1 opacity-90">
                          <span className="text-[10px] font-black italic">{card.cardIssuer}</span>
                          <div className="flex items-center gap-1">
                            <div className="w-3 h-3 bg-red-400 rounded-full" />
                            <span className="text-[11px] font-black tracking-tighter">VISA</span>
                          </div>
                       </div>
                    </div>
                  )}
               </div>
            </div>

            {/* Title & Summary */}
            <div className="mb-12 space-y-4">
               <h1 className="text-[26px] font-black text-slate-900 tracking-tight leading-tight">
                 {card.cardIssuer} {card.cardName}
               </h1>
               <p className="text-[16px] font-semibold text-slate-500 leading-relaxed break-keep">
                 연 최대 {Math.floor(card.expectedBenefitAmount * 12 / 10000).toLocaleString()}만원 할인 {card.recommendedReasons[0]?.split(' ')[0] || "전분야"} 10%, 주요 가맹점 집중 할인
               </p>
            </div>

            {/* Benefits List */}
            <div className="space-y-9 mb-12 flex-1">
               {card.recommendedReasons.map((reason, idx) => {
                 const getIcon = (index: number) => {
                   const icons = [
                     <ShoppingBag className="w-6 h-6 text-[#2E7D32]" />,
                     <Smartphone className="w-6 h-6 text-[#1A73E8]" />,
                     <Zap className="w-6 h-6 text-[#EA8600]" />,
                     <Utensils className="w-6 h-6 text-[#D93025]" />,
                     <Car className="w-6 h-6 text-[#00897B]" />
                   ];
                   return icons[index % icons.length];
                 };

                 const iconBgColors = [
                   'bg-[#F1F8F1]',
                   'bg-[#F1F3FB]',
                   'bg-[#FFF7E1]',
                   'bg-[#FDF2F2]',
                   'bg-[#F0F7F7]'
                 ];

                 return (
                   <div key={idx} className="flex items-center gap-5 group">
                     <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0", iconBgColors[idx % iconBgColors.length])}>
                        {getIcon(idx)}
                     </div>
                     <div className="flex-1">
                        <p className="text-[17px] font-normal text-slate-600 leading-snug">
                           {reason.split(/(\*\*.*?\*\*|\d+[,0-9]*(?:원|%)?)/).map((part, i) => {
                             if (part.startsWith('**') && part.endsWith('**')) {
                               return (
                                 <span key={i} className="font-extrabold text-slate-900">
                                   {part.slice(2, -2)}
                                 </span>
                               );
                             }
                             if (/^(\d+[,0-9]*(?:원|%)?)$/.test(part) && part.length > 0) {
                               return (
                                 <span key={i} className="text-[#3182F6] font-black">
                                   {part}
                                 </span>
                               );
                             }
                             return (
                               <span key={i} className="text-slate-700 font-medium">
                                 {part}
                               </span>
                             );
                           })}
                        </p>
                     </div>
                   </div>
                 );
               })}
            </div>

            <div className="p-5 bg-[#F9FAFB] rounded-2xl flex items-start gap-4 border border-slate-100 mt-auto">
               <Info className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
               <p className="text-[14px] font-medium text-slate-500 leading-relaxed">
                 포코 AI가 분석한 {card.cardName}의 월 평균 예상 혜택은 <span className="text-[#3182F6] font-bold">{Math.floor(card.expectedBenefitAmount).toLocaleString()}원</span> 입니다.
               </p>
            </div>
          </main>
        ))}
      </div>
      
    </div>
  );
}


function LoadingView() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[100dvh] bg-white px-8 text-center">
      <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-1000 mb-12">
        <h2 className="text-[26px] font-black text-slate-900 leading-tight tracking-tight">
          소비 데이터를<br />분석하고 있어요
        </h2>
        
        <div className="flex flex-col items-center gap-2">
           <p className="text-[15px] font-bold text-slate-400">
             가장 큰 혜택을 돌려받을 수 있는<br />마스터피스 카드를 찾는 중...
           </p>
        </div>
      </div>

      <div className="w-56 h-56 flex items-center justify-center">
        <Lottie 
          animationData={loadingAnim} 
          loop={true} 
          className="w-full h-full"
        />
      </div>
    </div>
  );
}

function ErrorView({ message, onRetry }: { message: string, onRetry: () => void }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center min-h-[100dvh] bg-white px-8">
      <div className="w-20 h-20 bg-red-50 rounded-[30px] flex items-center justify-center mb-8">
        <AlertTriangle className="w-10 h-10 text-red-500" />
      </div>
      <h2 className="text-xl font-black text-slate-900 mb-3 tracking-tight">분석에 실패했습니다</h2>
      <p className="text-sm font-bold text-slate-500 text-center mb-10 max-w-[240px]">
        {message}
      </p>
      
      <div className="flex gap-4 w-full max-w-xs">
        <button onClick={() => navigate(-1)} className="flex-1 py-4 rounded-2xl bg-slate-200 text-slate-600 font-bold active:scale-95 transition-all text-sm">
          뒤로
        </button>
        <button onClick={onRetry} className="flex-1 py-4 rounded-2xl bg-[#3182F6] text-white font-bold active:scale-95 transition-all text-sm">
          다시시도
        </button>
      </div>
    </div>
  );
}
