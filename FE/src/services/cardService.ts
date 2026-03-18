import type { RecommendedCardType } from "@/components/poco/card/CardRecommendationItem";

export const fetchRecommendedCards = async (): Promise<RecommendedCardType[]> => {
  // 실제로는 API 호출 (e.g., fetch('/api/cards/recommendations'))
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: "1", name: "신한 마이위너스 카드", company: "신한카드", image: "bg-gradient-to-br from-blue-500 to-indigo-600", benefit: "자주가는 가맹점 최대 10% 적립", annualFee: "15,000원", badge: "1위" },
        { id: "2", name: "KB국민 다담카드", company: "KB국민카드", image: "bg-gradient-to-br from-yellow-400 to-orange-500", benefit: "대중교통/통신비 10% 청구할인", annualFee: "12,000원", badge: "2위" },
        { id: "3", name: "현대카드 ZERO Edition2", company: "현대카드", image: "bg-gradient-to-br from-slate-200 to-slate-400", benefit: "조건없이 모든 가맹점 0.7% 할인", annualFee: "10,000원" },
      ]);
    }, 500);
  });
};
