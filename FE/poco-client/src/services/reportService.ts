import { apiClient } from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

// ====== 기존 프론트 타입 유지 (store/page 호환) ======

export interface MonthlyReport {
  month: number;
  totalSpent: number;
  insightText: string;
  categorySpending: CategorySpending[];
  reportId?: string;
}

export interface CategorySpending {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface HistoricalTrend {
  monthLabel: string;
  amount: number;
}

// ====== 내부 유틸 ======

const COLORS = ["#10b981", "#0ea5e9", "#f59e0b", "#f43f5e", "#a855f7", "#64748b"];
const CATEGORY_NAMES: Record<number, string> = {
  1: "식비", 2: "교통", 3: "주거", 4: "쇼핑", 5: "문화/여가",
  6: "의료", 7: "교육", 8: "통신", 9: "보험", 10: "기타",
};

function getUserId(): number {
  return useAuthStore.getState().userId || 9999;
}

function getYearMonth(month: number): string {
  const y = new Date().getFullYear();
  return `${y}${String(month).padStart(2, "0")}`;
}

// ====== API 함수 ======

/**
 * 월간 리포트 조회 (있으면 GET, 없으면 POST 생성) + 예산 항목 조회
 *
 * 실제 백엔드:
 *   GET  /v1/users/{userId}/reports?yearMonth=YYYYMM  (목록 조회)
 *   GET  /v1/reports/{reportId}                        (상세 조회)
 *   POST /v1/users/{userId}/reports/monthly?yearMonth=YYYYMM (생성)
 *   GET  /v1/users/{userId}/budgets/{yearMonth}/budget-items (카테고리별 지출)
 */
export const fetchMonthlyReport = async (month: number): Promise<MonthlyReport | null> => {
  const userId = getUserId();
  const yearMonth = getYearMonth(month);

  try {
    // 1) 먼저 기존 리포트 조회 (GET)
    let report: any = null;
    try {
      const listRaw: any = await apiClient.get(
        `/v1/users/${userId}/reports`,
        { params: { yearMonth, size: 1 } }
      );
      const items = listRaw?.data?.items || listRaw?.items || [];
      if (items.length > 0) {
        const detailRaw: any = await apiClient.get(`/v1/reports/${items[0].reportId}`);
        report = detailRaw?.data || detailRaw;
      }
    } catch {
      console.log("[reportService] 기존 리포트 없음, 새로 생성 시도");
    }

    // 2) 없으면 새로 생성 (POST)
    if (!report) {
      try {
        const reportRaw: any = await apiClient.post(
          `/v1/users/${userId}/reports/monthly`,
          null,
          { params: { yearMonth } }
        );
        report = reportRaw?.data || reportRaw;
      } catch (postErr: any) {
        // 400이면 이미 존재 — 다시 GET 시도
        if (postErr?.response?.status === 400) {
          console.log("[reportService] 리포트 이미 존재, 다시 조회");
          const listRaw: any = await apiClient.get(
            `/v1/users/${userId}/reports`,
            { params: { yearMonth, size: 1 } }
          );
          const items = listRaw?.data?.items || listRaw?.items || [];
          if (items.length > 0) {
            const detailRaw: any = await apiClient.get(`/v1/reports/${items[0].reportId}`);
            report = detailRaw?.data || detailRaw;
          }
        } else {
          throw postErr;
        }
      }
    }

    // 3) 예산 항목 조회 (카테고리별 지출 → 도넛 차트용)
    let budgetItems: any[] = [];
    try {
      const budgetRaw: any = await apiClient.get(
        `/v1/users/${userId}/budgets/${yearMonth}/budget-items`,
        { params: { size: 50 } }
      );
      budgetItems = budgetRaw?.data?.items || budgetRaw?.items || [];
    } catch {
      console.warn("[reportService] budget-items 없음 (정상 — 데이터 없을 수 있음)");
    }

    // 4) 프론트 타입으로 변환
    const totalSpent = budgetItems.reduce((sum: number, b: any) => sum + (b.spentAmount || 0), 0);
    const categorySpending: CategorySpending[] = budgetItems
      .filter((b: any) => b.spentAmount > 0)
      .map((b: any, i: number) => ({
        categoryId: String(b.mainCategoryId),
        categoryName: CATEGORY_NAMES[b.mainCategoryId] || `카테고리 ${b.mainCategoryId}`,
        amount: b.spentAmount,
        percentage: totalSpent > 0 ? Math.round((b.spentAmount / totalSpent) * 100) : 0,
        color: COLORS[i % COLORS.length],
      }));

    return {
      month,
      totalSpent,               // budget-items.spentAmount 합산 (도넛 차트와 동일 소스)
      insightText: report?.summaryText || "",
      categorySpending,
      reportId: String(report?.reportId || ""),
    };
  } catch (error) {
    console.error("[reportService] fetchMonthlyReport failed:", error);
    return null;
  }
};

/**
 * 카테고리별 지출 추이 조회
 *
 * 실제 백엔드:
 *   GET /v1/users/{userId}/budgets/categories/{categoryId}/trends?months=3
 */
export const fetchCategoryTrend = async (categoryId: string): Promise<HistoricalTrend[]> => {
  const userId = getUserId();

  try {
    const raw: any = await apiClient.get(
      `/v1/users/${userId}/budgets/categories/${categoryId}/trends`,
      { params: { months: 3 } }
    );
    const data = raw?.data || raw;
    const trends = data?.trends || [];
    return trends.map((t: any) => ({
      monthLabel: t.yearMonth || t.monthLabel || "",
      amount: t.spentAmount || t.amount || 0,
    }));
  } catch (error) {
    console.error("[reportService] fetchCategoryTrend failed:", error);
    return [];
  }
};
