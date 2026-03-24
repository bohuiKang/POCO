import apiClient from '@/lib/apiClient';

export interface ReportItem {
  reportItemId: number;
  mainCategoryId: number;
  categoryName: string;
  totalAmount: number;
  transactionCount: number;
  ratio: number; // 0~100 (%)
}

export interface Report {
  reportId: number;
  userId: number;
  yearMonth: string;
  totalSpentAmount: number;
  insightSummary: string | null;
  reportItems: ReportItem[];
  createdAt: string;
}

export const reportService = {
  // 사용자의 리포트 목록 조회 (월별)
  getReports: async (userId: number) => {
    const res = await apiClient.get<{ data: Report[] }>(`/v1/users/${userId}/reports`);
    return (res.data as any)?.data ?? res.data ?? [];
  },

  // 특정 리포트 상세 조회
  getReport: async (reportId: number) => {
    const res = await apiClient.get<Report>(`/v1/reports/${reportId}`);
    return (res.data as any)?.data ?? res.data;
  },

  // 월간 리포트 항목 조회 (카테고리별)
  getReportItems: async (reportId: number) => {
    const res = await apiClient.get<{ data: ReportItem[] }>(`/v1/reports/${reportId}/items`);
    return (res.data as any)?.data ?? res.data ?? [];
  },

  // 월간 리포트 생성 요청
  generateMonthlyReport: async (userId: number, yearMonth: string) => {
    const res = await apiClient.post(`/v1/users/${userId}/reports/monthly`, { yearMonth });
    return res.data;
  },
};
