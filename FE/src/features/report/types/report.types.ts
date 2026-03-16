export interface CategoryExpense {
  name: string;
  amount: number;
  percentage: number;
  colorClass: string;
}

export interface ReportInsight {
  title: string;
  desc: string;
  type: 'warning' | 'success';
}

export interface ReportCategoryExpenseDetail {
  name: string;
  spent: number;
  budget: number;
  percentage: number;
}
