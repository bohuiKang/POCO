import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { notificationService, type Notification } from '@/services/notificationService';
import { Bell, ChevronLeft, CheckCircle2, AlertCircle, TrendingUp, Info, Banknote } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useDistributionStore } from '@/store/useDistributionStore';
import { DistributionProposalSheet } from '@/components/poco/distribution/DistributionProposalSheet';

const TYPE_CONFIG: Record<string, { icon: ReactNode; color: string; bg: string }> = {
  BUDGET_ALERT:       { icon: <AlertCircle className="w-4 h-4" />, color: 'text-orange-500', bg: 'bg-orange-50' },
  BUDGET_EXCEED:      { icon: <AlertCircle className="w-4 h-4" />, color: 'text-red-500',    bg: 'bg-red-50' },
  REPORT_READY:       { icon: <TrendingUp  className="w-4 h-4" />, color: 'text-primary',    bg: 'bg-primary/10' },
  DEPOSIT:            { icon: <TrendingUp  className="w-4 h-4" />, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  BUDGET_DISTRIBUTION:{ icon: <Banknote   className="w-4 h-4" />, color: 'text-indigo-500', bg: 'bg-indigo-50' },
};
const defaultConfig = { icon: <Info className="w-4 h-4" />, color: 'text-slate-400', bg: 'bg-slate-50' };

function formatRelative(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return '방금 전';
  if (m < 60) return `${m}분 전`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}시간 전`;
  const d = Math.floor(h / 24);
  return `${d}일 전`;
}

export default function NotificationPage() {
  const navigate = useNavigate();
  const { userId } = useAuthStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDistribution, setShowDistribution] = useState(false);
  const { fetchProposal, proposal } = useDistributionStore();

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    notificationService.getNotifications(userId)
      .then((res) => setNotifications(Array.isArray(res) ? res : ((res as any)?.data ?? [])))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, [userId]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleNotificationClick = async (n: Notification) => {
    if (n.notificationType === 'BUDGET_DISTRIBUTION') {
      await fetchProposal();
      setShowDistribution(true);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* 헤더 */}
      <div className="flex items-center px-4 py-4 sticky top-0 bg-background/95 backdrop-blur-sm z-20 border-b border-slate-50">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-slate-50 rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="flex-1 text-center font-black text-[15px] mr-6">알림</span>
        {unreadCount > 0 && (
          <span className="text-[10px] font-black text-primary bg-primary/10 px-2 py-1 rounded-full">
            {unreadCount}
          </span>
        )}
      </div>

      <div className="flex-1 px-4 py-4">
        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="animate-pulse bg-slate-100 h-16 rounded-2xl" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Bell className="w-8 h-8 text-slate-200" />
            <p className="text-sm font-bold text-muted-foreground">알림이 없습니다</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => {
              const cfg = TYPE_CONFIG[n.notificationType] ?? defaultConfig;
              const isClickable = n.notificationType === 'BUDGET_DISTRIBUTION';
              return (
                <div
                  key={n.notificationId}
                  onClick={() => handleNotificationClick(n)}
                  className={`flex items-start gap-3 p-4 rounded-2xl border transition-all ${
                    n.isRead ? 'bg-white border-slate-100' : 'bg-primary/3 border-primary/10'
                  } ${isClickable ? 'cursor-pointer active:scale-[0.98]' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${cfg.bg} ${cfg.color}`}>
                    {cfg.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[12px] font-black text-foreground">{n.title}</p>
                      {n.isRead && <CheckCircle2 className="w-3 h-3 text-slate-200 shrink-0" />}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-[10px] text-slate-300 mt-1 font-medium">{formatRelative(n.createdAt)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 분배 제안 시트 */}
      {showDistribution && proposal && (
        <DistributionProposalSheet onClose={() => setShowDistribution(false)} />
      )}
    </div>
  );
}
