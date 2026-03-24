import apiClient from '@/lib/apiClient';

export interface Notification {
  notificationId: number;
  title: string;
  message: string;
  notificationType: string;
  isRead: boolean;
  createdAt: string;
}

export const notificationService = {
  getNotifications: async (userId: number) => {
    const res = await apiClient.get<{ data: Notification[] }>(`/v1/users/${userId}/notifications`);
    return (res.data as any)?.data ?? res.data ?? [];
  },
};
