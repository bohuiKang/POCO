export interface CardType {
  id: string;
  name: string;
  bankName: string;
  imageUrl: string;
  annualFee: number;
  previousMonthRecord?: number;
  benefits: CardBenefit[];
  mainBenefitCategory: string; // e.g., "food", "living", "fun"
}

export interface CardBenefit {
  title: string;
  description: string;
  percentage?: number;
}

export const MOCK_CARDS: CardType[] = [
  {
    id: "poco-prime",
    name: "POCO Prime 카드",
    bankName: "POCO Bank",
    imageUrl: "/cards/poco-prime.png", // Mock path
    annualFee: 15000,
    previousMonthRecord: 300000,
    mainBenefitCategory: "food",
    benefits: [
      { title: "식비 10% 적립", description: "모든 음식점/카페 이용 금액의 10% 포인트 적립", percentage: 10 },
      { title: "편의점 5% 할인", description: "주요 편의점 이용 시 5% 청구 할인", percentage: 5 },
      { title: "넷플릭스 2천원 할인", description: "디지털 구독 서비스 2,000원 정액 할인" }
    ]
  },
  {
    id: "poco-living",
    name: "POCO 리빙 카드",
    bankName: "POCO Bank",
    imageUrl: "/cards/poco-living.png",
    annualFee: 10000,
    previousMonthRecord: 300000,
    mainBenefitCategory: "living",
    benefits: [
      { title: "생활 업종 7% 할인", description: "마트, 주유, 통신비 7% 통합 할인", percentage: 7 },
      { title: "병원/약국 5% 할인", description: "의료비 지출액의 5% 청구 할인", percentage: 5 },
      { title: "대중교통 10% 적립", description: "버스/지하철 이용 금액의 10% 포인트 적립", percentage: 10 }
    ]
  },
  {
    id: "poco-play",
    name: "POCO 플레이 카드",
    bankName: "POCO Bank",
    imageUrl: "/cards/poco-play.png",
    annualFee: 12000,
    previousMonthRecord: 500000,
    mainBenefitCategory: "fun",
    benefits: [
      { title: "영화/공연 20% 할인", description: "CGV, 롯데시네마 등 20% 즉시 할인", percentage: 20 },
      { title: "쇼핑 10% 적립", description: "온라인 쇼핑몰 10% 포인트 적립", percentage: 10 },
      { title: "도서/자기계발 10% 할인", description: "교보문고, YES24 이용 시 10% 할인", percentage: 10 }
    ]
  }
];

export const getCardRecommendations = async (topCategoryId: string): Promise<CardType[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Prioritize cards that match the top category
      const recommendations = [...MOCK_CARDS].sort((a, b) => {
        if (a.mainBenefitCategory === topCategoryId) return -1;
        if (b.mainBenefitCategory === topCategoryId) return 1;
        return 0;
      });
      resolve(recommendations);
    }, 1500); // Simulate analysis time
  });
};
