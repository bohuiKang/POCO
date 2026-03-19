export interface BudgetCategory {
  name: string;
  amount: number;
  currentBalance: number;
  percentage: number;
  status: 'NORMAL' | 'CAUTION' | 'DANGER';
  bankName: string;
  accountNumber: string;
  color?: string; // For UI display in onboarding/reports
}

export const fetchRecommendedCategories = async (): Promise<BudgetCategory[]> => {
  // 실제로는 API 호출 (e.g., fetch('/api/budget/recommendations'))
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { 
          name: "식비", 
          amount: 350000, 
          currentBalance: 10000, 
          percentage: 28, 
          status: 'DANGER',
          bankName: "하나",
          accountNumber: "1512-****-****",
          color: "bg-red-500"
        },
        { 
          name: "생활비", 
          amount: 300000, 
          currentBalance: 12000, 
          percentage: 24, 
          status: 'CAUTION',
          bankName: "우리",
          accountNumber: "1512-****-****",
          color: "bg-yellow-500"
        },
        { 
          name: "여가", 
          amount: 150000, 
          currentBalance: 90000, 
          percentage: 19, 
          status: 'NORMAL',
          bankName: "하나",
          accountNumber: "1512-****-****",
          color: "bg-green-500"
        },
        { 
          name: "비상금", 
          amount: 200000, 
          currentBalance: 20000, 
          percentage: 14, 
          status: 'CAUTION',
          bankName: "우리",
          accountNumber: "1512-****-****",
          color: "bg-primary"
        },
      ]);
    }, 500);
  });
};
