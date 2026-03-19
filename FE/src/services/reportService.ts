
export interface MonthlyReport {
  month: number;
  totalSpent: number;
  insightText: string;
  categorySpending: CategorySpending[];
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

export const fetchMonthlyReport = async (month: number): Promise<MonthlyReport> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        month,
        totalSpent: 2450000,
        insightText: "점심 외식 비중이 지난달보다 15% 늘었어요. '식비' 카테고리 관리가 필요해보입니다!",
        categorySpending: [
          { categoryId: "food", categoryName: "식비", amount: 950000, percentage: 38, color: "#4caf50" },
          { categoryId: "living", categoryName: "생활비", amount: 650000, percentage: 26, color: "#0ea5e9" },
          { categoryId: "fun", categoryName: "여가", amount: 450000, percentage: 18, color: "#f59e0b" },
          { categoryId: "etc", categoryName: "기타", amount: 400000, percentage: 18, color: "#64748b" },
        ]
      });
    }, 500);
  });
};

export const fetchCategoryTrend = async (categoryId: string): Promise<HistoricalTrend[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const baseValues: Record<string, number> = {
        food: 950000,
        living: 650000,
        fun: 450000,
        etc: 400000,
      };
      const base = baseValues[categoryId] || 500000;
      
      resolve([
        { monthLabel: "1월", amount: base * 0.85 },
        { monthLabel: "2월", amount: base * 0.92 },
        { monthLabel: "3월", amount: base },
      ]);
    }, 400);
  });
};
