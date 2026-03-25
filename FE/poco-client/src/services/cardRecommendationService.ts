import { apiClient } from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

export interface CardRecommendation {
  cardRecommendationId: number;
  cardProductId: number;
  cardName: string;
  cardIssuer: string;
  cardImageUrl: string;
  expectedBenefitAmount: number;
  recommendedReasons: string[];
}

function getUserId(): number {
  return useAuthStore.getState().userId || 9999;
}

/**
 * 카드 추천 데이터 불러오기
 * 이번 달 추천 내역이 없으면 (또는 첫 호출이면) 백엔드가 AI 시뮬레이션을 돌린 후 반환
 * @param yearMonth - yyyyMM 포맷 (옵션)
 * @returns CardRecommendation 리스트
 */
export const fetchCardRecommendations = async (
  yearMonth?: string
): Promise<CardRecommendation[]> => {
  const userId = getUserId();
  try {
    const response: any = await apiClient.get(
      `/v1/users/${userId}/card-recommendations`,
      {
        params: yearMonth ? { yearMonth } : undefined,
        // AI 통신이 있을 수 있으므로 여유 있게 설정
        timeout: 45000, 
      }
    );
    return response.data;
  } catch (error) {
    console.error("[cardRecommendationService] fetchCardRecommendations error:", error);
    throw error;
  }
};
