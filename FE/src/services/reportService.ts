export interface CategoryExpense {
  name: string;
  amount: number;
  percentage: number;
  colorClass: string;
}

export interface ReportCategoryExpenseDetail {
  name: string;
  spent: number;
  budget: number;
  percentage: number;
}

export interface ReportInsight {
  title: string;
  desc: string;
  type: 'warning' | 'success';
}

export interface BudgetSuggestion {
  name: string;
  current: number;
  suggested: number;
  change: number;
}

export interface BudgetAdjustmentReason {
  category: string;
  from: number;
  to: number;
  reason: string;
  color: string;
}

export interface AdjustedBudget {
  name: string;
  amount: number;
  percentage: number;
  color: string;
  changed: boolean;
}

// 1. 리포트 요약 정보 (주간/월간)
export const fetchReportSummary = async (period: 'weekly' | 'monthly'): Promise<{ categories: CategoryExpense[]; totalAmount: number }> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const categories: CategoryExpense[] = [
        { name: '식비', amount: period === 'weekly' ? 150000 : 600000, percentage: 36, colorClass: 'bg-[var(--toss-blue)]' },
        { name: '생활비', amount: period === 'weekly' ? 120000 : 500000, percentage: 29, colorClass: 'bg-[var(--toss-green)]' },
        { name: '여가', amount: period === 'weekly' ? 80000 : 400000, percentage: 19, colorClass: 'bg-[var(--toss-yellow)]' },
        { name: '기타', amount: period === 'weekly' ? 65000 : 300000, percentage: 16, colorClass: 'bg-[var(--toss-gray-400)]' },
      ];
      const totalAmount = categories.reduce((sum, cat) => sum + cat.amount, 0);
      resolve({ categories, totalAmount });
    }, 400);
  });
};

// 2. 리포트 상세 분석 (이번주 소비 패턴)
export const fetchReportDetail = async (): Promise<{ totalBudget: number; totalSpent: number; totalPercentage: number; categories: ReportCategoryExpenseDetail[]; insights: ReportInsight[] }> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const totalBudget = 1000000;
      const totalSpent = 700000;
      const totalPercentage = Math.round((totalSpent / totalBudget) * 100);

      const categories: ReportCategoryExpenseDetail[] = [
        { name: '식비', spent: 150000, budget: 150000, percentage: 100 },
        { name: '생활비', spent: 120000, budget: 150000, percentage: 80 },
        { name: '여가', spent: 80000, budget: 150000, percentage: 53 },
        { name: '교통', spent: 45000, budget: 150000, percentage: 30 },
      ];

      const insights: ReportInsight[] = [
        { title: '식비가 많이 나갔어요', desc: '외식비가 전주 대비 25% 증가했어요', type: 'warning' },
        { title: '교통비 절약 중', desc: '지난달보다 15% 줄었어요', type: 'success' },
      ];

      resolve({ totalBudget, totalSpent, totalPercentage, categories, insights });
    }, 400);
  });
};

// 3. 다음 달 예산 추천
export const fetchNextBudgetSuggestions = async (): Promise<BudgetSuggestion[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { name: '식비', current: 600000, suggested: 550000, change: -8 },
        { name: '생활비', current: 500000, suggested: 500000, change: 0 },
        { name: '여가', current: 400000, suggested: 350000, change: -12 },
        { name: '비상금', current: 300000, suggested: 350000, change: 17 },
        { name: '저축', current: 300000, suggested: 350000, change: 17 },
      ]);
    }, 400);
  });
};

// 4. 예산 조정 이유
export const fetchBudgetAdjustmentReasons = async (): Promise<BudgetAdjustmentReason[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { 
          category: '식비', 
          from: 600000, 
          to: 550000, 
          reason: '외식 비용이 평균보다 높았어요. 조금 줄여볼까요?',
          color: 'bg-[var(--toss-blue)]'
        },
        { 
          category: '여가', 
          from: 400000, 
          to: 350000, 
          reason: '문화생활비가 예산을 초과했어요',
          color: 'bg-[var(--toss-yellow)]'
        },
        { 
          category: '비상금', 
          from: 300000, 
          to: 350000, 
          reason: '예상치 못한 지출에 대비해 늘려보세요',
          color: 'bg-[var(--toss-gray-400)]'
        },
      ]);
    }, 400);
  });
};

// 5. 확정된 예산 조회
export const fetchAdjustedBudget = async (): Promise<AdjustedBudget[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { name: '식비 통장', amount: 550000, percentage: 26, color: 'bg-[var(--toss-blue)]', changed: true },
        { name: '생활비 통장', amount: 500000, percentage: 24, color: 'bg-[var(--toss-green)]', changed: false },
        { name: '여가 통장', amount: 350000, percentage: 17, color: 'bg-[var(--toss-yellow)]', changed: true },
        { name: '비상금 통장', amount: 350000, percentage: 17, color: 'bg-[var(--toss-gray-400)]', changed: true },
        { name: '저축 통장', amount: 350000, percentage: 16, color: 'bg-[var(--toss-pink)]', changed: true },
      ]);
    }, 400);
  });
};

// 6. 홈 화면 전용 지출 요약
export interface HomeBudgetSummary {
  totalBudget: number;
  spentAmount: number;
  remainingAmount: number;
  status: "safe" | "warning" | "danger";
}

export const fetchHomeBudgetSummary = async (): Promise<HomeBudgetSummary> => {
  return new Promise(resolve => setTimeout(() => resolve({
    totalBudget: 1000000,
    spentAmount: 750000,
    remainingAmount: 250000,
    status: "safe"
  }), 600));
};
