// 카드 추천 기능은 별도 API 연동 필요 (TODO)
export interface CardType {
  id: string;
  name: string;
  bankName: string;
  imageUrl: string;
  annualFee: number;
  previousMonthRecord?: number;
  benefits: CardBenefit[];
  mainBenefitCategory: string;
}

export interface CardBenefit {
  title: string;
  description: string;
  percentage?: number;
}

/** TODO: 카드 추천 실제 API 연동 필요 */
export const getCardRecommendations = async (_topCategoryId: string): Promise<CardType[]> => {
  return [];
};
