export interface BudgetCategory {
  name: string;
  amount: number;
  percentage: number;
  color: string;
}

export const fetchRecommendedCategories = async (): Promise<BudgetCategory[]> => {
  // 실제로는 API 호출 (e.g., fetch('/api/budget/recommendations'))
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { name: "식비", amount: 600000, percentage: 28, color: "bg-primary" },
        { name: "생활비", amount: 500000, percentage: 24, color: "bg-cyan-500" },
        { name: "여가", amount: 400000, percentage: 19, color: "bg-yellow-500" },
        { name: "비상금", amount: 300000, percentage: 14, color: "bg-muted-foreground" },
        { name: "저축", amount: 300000, percentage: 15, color: "bg-destructive" },
      ]);
    }, 500); // 0.5초 딜레이 모사
  });
};
