import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard, LogOut, ChevronRight, Star, Bell, BellOff,
  Link2, Link2Off, Pencil, Check, X, Wallet,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import {
  fetchUserInfo, fetchAccounts, setMainAccount,
  updateUserInfo, fetchNotifications, markNotificationAsRead,
  fetchMyDataConnections, disconnectMyData,
} from '@/services/myService';
import type {
  UserInfo, AccountInfo, NotificationItem, MyDataConnection,
} from '@/services/myService';
import InstitutionIcon from '@/components/common/InstitutionIcon';
import { PATHS } from '@/router/paths';

export default function MyPage() {
  const navigate = useNavigate();
  const { clearAuth } = useAuthStore();

  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [accounts, setAccounts] = useState<AccountInfo[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mydataConnections, setMydataConnections] = useState<MyDataConnection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [showAccounts, setShowAccounts] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMyData, setShowMyData] = useState(false);

  const [isEditingSalary, setIsEditingSalary] = useState(false);
  const [editSalaryAmount, setEditSalaryAmount] = useState('');
  const [editSalaryDay, setEditSalaryDay] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [user, accs, notifs, mydata] = await Promise.all([
        fetchUserInfo(),
        fetchAccounts(),
        fetchNotifications(),
        fetchMyDataConnections(),
      ]);
      setUserInfo(user);
      setAccounts(accs);
      setNotifications(notifs.items);
      setUnreadCount(notifs.items.filter((n) => !n.read).length);
      setMydataConnections(mydata);
      setIsLoading(false);
    };
    load();
  }, []);

  const handleSetMain = async (accountId: number) => {
    await setMainAccount(accountId);
    const accs = await fetchAccounts();
    setAccounts(accs);
  };

  const handleLogout = () => {
    clearAuth();
    navigate(PATHS.ONBOARDING, { replace: true });
  };

  const startEditSalary = () => {
    setEditSalaryAmount(userInfo?.salaryAmount ? String(userInfo.salaryAmount) : '');
    setEditSalaryDay(userInfo?.salaryDay ? String(userInfo.salaryDay) : '25');
    setIsEditingSalary(true);
  };

  const saveSalary = async () => {
    if (!editSalaryAmount || !editSalaryDay) return;
    setIsSaving(true);
    try {
      await updateUserInfo({
        salaryAmount: Number(editSalaryAmount.replace(/,/g, '')),
        salaryDay: Number(editSalaryDay),
      });
      const updated = await fetchUserInfo();
      setUserInfo(updated);
      setIsEditingSalary(false);
    } catch (e) {
      console.error('급여 수정 실패:', e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkRead = async (id: number) => {
    await markNotificationAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.notificationId === id ? { ...n, read: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const handleDisconnect = async (connectionId: number) => {
    try {
      await disconnectMyData(connectionId);
      setMydataConnections((prev) =>
        prev.filter((c) => c.myDataConnectionId !== connectionId)
      );
    } catch (e) {
      console.error('마이데이터 해제 실패:', e);
    }
  };

  const formatPhone = (phone: string) =>
    phone.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3');

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const min = Math.floor(diff / 60000);
    if (min < 1) return '방금 전';
    if (min < 60) return `${min}분 전`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}시간 전`;
    const day = Math.floor(hr / 24);
    if (day < 7) return `${day}일 전`;
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  const institutionLabel = (id: string) => {
    const map: Record<string, string> = {
      shinhan: '신한은행', kb: 'KB국민은행', woori: '우리은행',
      hana: '하나은행', nh: 'NH농협', kakao: '카카오뱅크',
      toss: '토스뱅크', ibk: 'IBK기업은행',
    };
    return map[id] || id;
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-background max-w-screen-sm mx-auto pb-20">
      {/* ─── 프로필 헤더 ─── */}
      <div className="pt-6 pb-2 px-6">
        <p className="text-[15px] text-muted-foreground font-medium leading-snug">
          안녕하세요,
        </p>
        <p className="mt-1 text-[28px] font-black text-foreground leading-tight tracking-tight">
          {userInfo?.name ?? '사용자'}님
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {userInfo?.phoneNumber ? formatPhone(userInfo.phoneNumber) : ''}
        </p>
      </div>

      {/* ─── 급여 정보 ─── */}
      <div className="mx-6 mb-4">
        {isEditingSalary ? (
          <div className="mt-2 p-4 bg-white rounded-2xl border border-slate-100 space-y-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">월 급여 (원)</label>
              <input
                type="text"
                value={editSalaryAmount ? Number(editSalaryAmount).toLocaleString() : ''}
                onChange={(e) => setEditSalaryAmount(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full h-11 rounded-xl bg-background border border-slate-200 px-4 text-sm font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30"
                placeholder="0"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">급여일</label>
              <select
                value={editSalaryDay}
                onChange={(e) => setEditSalaryDay(e.target.value)}
                className="w-full h-11 rounded-xl bg-background border border-slate-200 px-4 text-sm font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary/20 appearance-none"
              >
                {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={String(d)}>매월 {d}일</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                onClick={saveSalary}
                disabled={isSaving || !editSalaryAmount}
                className="flex-1 h-10 bg-primary text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-transform disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                {isSaving ? '저장 중...' : '저장'}
              </button>
              <button
                onClick={() => setIsEditingSalary(false)}
                className="h-10 px-4 bg-slate-200 text-foreground text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <X className="w-4 h-4" />
                취소
              </button>
            </div>
          </div>
        ) : (
          userInfo?.salaryAmount && (
            <button
              onClick={startEditSalary}
              className="group w-full flex items-center px-4 py-3.5 rounded-2xl transition-colors outline-none focus:outline-none hover:bg-slate-50 active:scale-[0.98]"
            >
              <div className="w-8 h-8 rounded-full border border-foreground/25 flex items-center justify-center mr-3">
                <Wallet className="w-4 h-4 text-foreground/60" />
              </div>
              <div className="flex-1 text-left">
                <span className="font-bold text-foreground">
                  {userInfo.salaryAmount.toLocaleString()}원
                </span>
                <span className="text-xs text-muted-foreground ml-2">
                  매월 {userInfo.salaryDay}일
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Pencil className="w-3.5 h-3.5 text-muted-foreground/50 group-hover:text-primary transition-colors" />
              </div>
            </button>
          )
        )}
      </div>

      {/* ─── 메뉴 섹션 ─── */}
      <div className="mx-6 mb-4">
        <h2 className="text-lg font-bold text-foreground mb-2">내 정보 관리</h2>

        <div className="flex flex-col">
          {/* 연동 계좌 */}
          <button
            onClick={() => setShowAccounts((p) => !p)}
            className={`group relative flex items-center px-4 py-3.5 rounded-2xl transition-colors outline-none focus:outline-none active:scale-[0.98] ${
              showAccounts ? 'bg-primary/5' : 'hover:bg-slate-50'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 transition-colors ${
              showAccounts ? 'border-2 border-primary text-primary' : 'border border-foreground/25 text-foreground/60'
            }`}>
              <CreditCard className="w-4 h-4" />
            </div>
            <span className="flex-1 font-bold text-foreground text-left">연동 계좌</span>
            <span className={`text-xs font-bold px-1.5 py-0.5 rounded transition-colors ${
              showAccounts ? 'text-primary bg-primary/10' : 'text-muted-foreground bg-slate-100'
            }`}>
              {accounts.length}개
            </span>
            <ChevronRight className={`w-5 h-5 ml-1.5 transition-all ${
              showAccounts ? 'rotate-90 text-primary' : 'text-muted-foreground/50 group-hover:text-primary'
            }`} />
          </button>

          {showAccounts && (
            accounts.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <p className="text-sm text-muted-foreground">연동된 계좌가 없습니다</p>
              </div>
            ) : (
              <div className="ml-11 mr-4 mb-2">
                {accounts.map((acc) => (
                  <div key={acc.id} className="flex items-center gap-3 py-2.5">
                    <InstitutionIcon
                      type={acc.bankName.includes('증권') ? 'invest' : 'bank'}
                      name={acc.bankName}
                      size="w-8 h-8"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-foreground truncate">{acc.bankName}</p>
                        {acc.main && (
                          <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-600 border border-amber-200">
                            <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                            주거래
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{acc.accountTypeName}</p>
                    </div>
                    {!acc.main && (
                      <button
                        onClick={() => handleSetMain(acc.id)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-muted-foreground border border-slate-200 hover:border-primary hover:text-primary transition-colors"
                      >
                        <Star className="w-3 h-3" />
                        주거래
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )
          )}

          {/* 알림 */}
          <button
            onClick={() => setShowNotifications((p) => !p)}
            className={`group relative flex items-center px-4 py-3.5 rounded-2xl transition-colors outline-none focus:outline-none active:scale-[0.98] ${
              showNotifications ? 'bg-primary/5' : 'hover:bg-slate-50'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 transition-colors ${
              showNotifications ? 'border-2 border-primary text-primary' : 'border border-foreground/25 text-foreground/60'
            }`}>
              <Bell className="w-4 h-4" />
            </div>
            <span className="flex-1 font-bold text-foreground text-left">알림</span>
            {unreadCount > 0 && (
              <span className="text-xs font-bold px-1.5 py-0.5 rounded text-red-600 bg-red-100">
                {unreadCount}
              </span>
            )}
            <ChevronRight className={`w-5 h-5 ml-1.5 transition-all ${
              showNotifications ? 'rotate-90 text-primary' : 'text-muted-foreground/50 group-hover:text-primary'
            }`} />
          </button>

          {showNotifications && (
            notifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <BellOff className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">알림이 없습니다</p>
              </div>
            ) : (
              <div className="ml-11 mr-4 mb-2 max-h-64 overflow-y-auto">
                {notifications.map((n) => (
                  <button
                    key={n.notificationId}
                    onClick={() => !n.read && handleMarkRead(n.notificationId)}
                    className={`w-full flex items-start gap-2.5 py-2.5 text-left outline-none focus:outline-none transition-opacity ${
                      n.read ? 'opacity-40' : ''
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.read ? 'bg-transparent' : 'bg-primary'}`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm truncate ${n.read ? 'text-muted-foreground' : 'font-semibold text-foreground'}`}>
                        {n.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{formatDate(n.createdAt)}</p>
                    </div>
                  </button>
                ))}
              </div>
            )
          )}

          {/* 마이데이터 연동 */}
          <button
            onClick={() => setShowMyData((p) => !p)}
            className={`group relative flex items-center px-4 py-3.5 rounded-2xl transition-colors outline-none focus:outline-none active:scale-[0.98] ${
              showMyData ? 'bg-primary/5' : 'hover:bg-slate-50'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 transition-colors ${
              showMyData ? 'border-2 border-primary text-primary' : 'border border-foreground/25 text-foreground/60'
            }`}>
              <Link2 className="w-4 h-4" />
            </div>
            <span className="flex-1 font-bold text-foreground text-left">마이데이터 연동</span>
            <span className={`text-xs font-bold px-1.5 py-0.5 rounded transition-colors ${
              showMyData ? 'text-primary bg-primary/10' : 'text-muted-foreground bg-slate-100'
            }`}>
              {mydataConnections.length}개
            </span>
            <ChevronRight className={`w-5 h-5 ml-1.5 transition-all ${
              showMyData ? 'rotate-90 text-primary' : 'text-muted-foreground/50 group-hover:text-primary'
            }`} />
          </button>

          {showMyData && (
            mydataConnections.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <p className="text-sm text-muted-foreground">연동된 금융기관이 없습니다</p>
              </div>
            ) : (
              <div className="ml-11 mr-4 mb-2">
                {mydataConnections.map((conn) => (
                  <div key={conn.myDataConnectionId} className="flex items-center gap-3 py-2.5">
                    <InstitutionIcon
                      type={conn.institutionId.includes('card') ? 'card' : 'bank'}
                      name={conn.institutionId}
                      size="w-8 h-8"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">{institutionLabel(conn.institutionId)}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {conn.connectionStatus === 'CONNECTED' ? '연동 중' : conn.connectionStatus}
                        {conn.lastSyncedAt && ` · ${formatDate(conn.lastSyncedAt)}`}
                      </p>
                    </div>
                    {conn.connectionStatus === 'CONNECTED' && (
                      <button
                        onClick={() => handleDisconnect(conn.myDataConnectionId)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-red-500 border border-red-200 hover:bg-red-50 transition-colors"
                      >
                        <Link2Off className="w-3 h-3" />
                        해제
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>

      {/* ─── 로그아웃 ─── */}
      <div className="mx-6">
        <button
          onClick={handleLogout}
          className="group flex items-center px-4 py-3.5 rounded-2xl transition-colors outline-none focus:outline-none hover:bg-red-50/50 active:scale-[0.98]"
        >
          <div className="w-8 h-8 rounded-full border border-red-300 flex items-center justify-center mr-3">
            <LogOut className="w-4 h-4 text-red-500" />
          </div>
          <span className="font-bold text-red-500">로그아웃</span>
        </button>
      </div>
    </div>
  );
}
