// ─── 카테고리 SVG 이미지 임포트 (Vite 번들링) ────────────────────────────────
// 실제 에셋 파일: src/assets/categories/
import food from '@/assets/categories/food.svg';       // 식비 통장 (ID: 1)
import living from '@/assets/categories/living.svg';   // 생활비 통장 (ID: 2)
import transport from '@/assets/categories/transport.svg'; // 교통비 통장 (ID: 3)
import fixed from '@/assets/categories/fixed.svg';     // 주거/고정비 통장 (ID: 4)
import health from '@/assets/categories/health.svg';   // 의료/건강 통장 (ID: 5)
import leisure from '@/assets/categories/leisure.svg'; // 쇼핑/여가 통장 (ID: 6)
import saving from '@/assets/categories/saving.svg';   // 저축/목표 통장 (ID: 7)
import main from '@/assets/categories/main.svg';       // 주거래 통장 (기본 폴백)

// ─── 카테고리 ID → 이미지 매핑 ───────────────────────────────────────────────
// BudgetReviewStep.tsx의 getCategoryName 함수의 ID 기준과 동일하게 맞춤
const CATEGORY_IMAGE_MAP: Record<number, string> = {
  1: food,       // 식비 통장
  2: living,     // 생활비 통장
  3: transport,  // 교통비 통장
  4: fixed,      // 주거/고정비 통장
  5: leisure,    // 여가 (디비 상 5번이 여가)
  6: health,     // 의료/건강 (디비 상 6번)
  7: saving,     // 저축/목표 통장
  8: main,       // 주거래 통장 (기본 폴백)
};

/**
 * 카테고리 ID에 맞는 SVG 이미지 경로를 반환합니다.
 * 매핑이 없는 경우 null을 반환하며, 호출부에서 폴백(이모지 등)을 처리해야 합니다.
 * @param id - 카테고리 ID (숫자)
 * @returns 이미지 경로 문자열 | null
 */
export function getCategoryImage(id: number): string | null {
  return CATEGORY_IMAGE_MAP[id] ?? null;
}
