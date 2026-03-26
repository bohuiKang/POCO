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
import PageContainer from '@/components/common/PageContainer';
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

  // 섹션 토글
  const [showAccounts, setShowAccounts] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMyData, setShowMyData] = useState(false);

  // 급여 수정 모드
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

  // ── 주거래 설정 ──
  const handleSetMain = async (accountId: number) => {
    await setMainAccount(accountId);
    const accs = await fetchAccounts();
    setAccounts(accs);
  };

  // ── 로그아웃 ──
  const handleLogout = () => {
    clearAuth();
    navigate(PATHS.ONBOARDING, { replace: true });
  };

  // ── 급여 수정 ──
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

  // ── 알림 읽음 ──
  const handleMarkRead = async (id: number) => {
    await markNotificationAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.notificationId === id ? { ...n, read: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  // ── 마이데이터 해제 ──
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

  // ── 유틸 ──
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
    <PageContainer className="bg-background min-h-screen pb-24">
      {/* ─── 프로필 헤더 ─── */}
      <div className="bg-white rounded-3xl p-6 mb-4 shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-lg font-semibold text-foreground truncate">
              {userInfo?.name ?? '사용자'}
            </p>
            <p className="text-sm text-muted-foreground">
              {userInfo?.phoneNumber ? formatPhone(userInfo.phoneNumber) : '-'}
            </p>
          </div>
        </div>

        {/* 급여 정보 (표시 / 수정 모드) */}
        {isEditingSalary ? (
          <div className="mt-4 p-4 bg-slate-50 rounded-2xl space-y-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">월 급여 (원)</label>
              <input
                type="text"
                value={editSalaryAmount ? Number(editSalaryAmount).toLocaleString() : ''}
                onChange={(e) => setEditSalaryAmount(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full h-11 rounded-xl bg-white border border-slate-200 px-4 text-sm font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30"
                placeholder="0"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">급여일</label>
              <select
                value={editSalaryDay}
                onChange={(e) => setEditSalaryDay(e.target.value)}
                className="w-full h-11 rounded-xl bg-white border border-slate-200 px-4 text-sm font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary/20 appearance-none"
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
            <div className="mt-4">
              <div className="flex gap-3">
                <div className="flex-1 bg-slate-50 rounded-2xl p-3 text-center">
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest mb-1">월 급여</p>
                  <p className="text-sm font-semibold text-foreground">
                    {userInfo.salaryAmount.toLocaleString()}원
                  </p>
                </div>
                <div className="flex-1 bg-slate-50 rounded-2xl p-3 text-center">
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest mb-1">급여일</p>
                  <p className="text-sm font-semibold text-foreground">
                    매월 {userInfo.salaryDay}일
                  </p>
                </div>
              </div>
              <button
                onClick={startEditSalary}
                className="mt-2 w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors"
              >
                <Pencil className="w-3 h-3" />
                급여 정보 수정
              </button>
            </div>
          )
        )}
      </div>

      {/* ─── 연동 계좌 ─── */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 mb-4 overflow-hidden">
        <button
          onClick={() => setShowAccounts((p) => !p)}
          className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
        >
          <CreditCard className="w-4 h-4 text-primary" />
          <span className="flex-1 text-sm font-semibold text-foreground">연동 계좌 보기</span>
          <span className="text-xs text-muted-foreground mr-1">{accounts.length}개</span>
          <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${showAccounts ? 'rotate-90' : ''}`} />
        </button>

        {showAccounts && (
          accounts.length === 0 ? (
            <div className="px-5 py-6 text-center border-t border-slate-100">
              <p className="text-sm text-muted-foreground">연동된 계좌가 없습니다</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border-t border-slate-100">
              {accounts.map((acc) => (
                <div key={acc.id} className="flex items-center gap-3 px-5 py-3.5">
                  <InstitutionIcon
                    type={acc.bankName.includes('증권') ? 'invest' : 'bank'}
                    name={acc.bankName}
                    size="w-9 h-9"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-foreground truncate">{acc.bankName}</p>
                      {acc.main && (
                        <span className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-600 border border-amber-200">
                          <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                          주거래
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{acc.accountTypeName}</p>
                  </div>
                  {!acc.main && (
                    <button
                      onClick={() => handleSetMain(acc.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-muted-foreground border border-slate-200 hover:border-primary hover:text-primary transition-colors"
                    >
                      <Star className="w-3 h-3" />
                      주거래 설정
                    </button>
                  )}
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* ─── 알림 ─── */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 mb-4 overflow-hidden">
        <button
          onClick={() => setShowNotifications((p) => !p)}
          className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
        >
          <Bell className="w-4 h-4 text-primary" />
          <span className="flex-1 text-sm font-semibold text-foreground">알림</span>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-600">
              {unreadCount}
            </span>
          )}
          <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${showNotifications ? 'rotate-90' : ''}`} />
        </button>

        {showNotifications && (
          notifications.length === 0 ? (
            <div className="px-5 py-8 text-center border-t border-slate-100">
              <BellOff className="w-8 h-8 text-slate-200 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">알림이 없습니다</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border-t border-slate-100 max-h-64 overflow-y-auto">
              {notifications.map((n) => (
                <button
                  key={n.notificationId}
                  onClick={() => !n.read && handleMarkRead(n.notificationId)}
                  className={`w-full flex items-start gap-3 px-5 py-3.5 text-left transition-colors ${
                    n.read ? 'opacity-50' : 'hover:bg-slate-50'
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
      </div>

      {/* ─── 마이데이터 연동 ─── */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 mb-4 overflow-hidden">
        <button
          onClick={() => setShowMyData((p) => !p)}
          className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
        >
          <Link2 className="w-4 h-4 text-primary" />
          <span className="flex-1 text-sm font-semibold text-foreground">마이데이터 연동 관리</span>
          <span className="text-xs text-muted-foreground mr-1">{mydataConnections.length}개</span>
          <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${showMyData ? 'rotate-90' : ''}`} />
        </button>

        {showMyData && (
          mydataConnections.length === 0 ? (
            <div className="px-5 py-6 text-center border-t border-slate-100">
              <p className="text-sm text-muted-foreground">연동된 금융기관이 없습니다</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border-t border-slate-100">
              {mydataConnections.map((conn) => (
                <div key={conn.myDataConnectionId} className="flex items-center gap-3 px-5 py-3.5">
                  <InstitutionIcon
                    type={conn.institutionId.includes('card') ? 'card' : 'bank'}
                    name={conn.institutionId}
                    size="w-9 h-9"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">{institutionLabel(conn.institutionId)}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {conn.connectionStatus === 'CONNECTED' ? '연동 중' : conn.connectionStatus}
                      {conn.lastSyncedAt && ` · 마지막 동기화 ${formatDate(conn.lastSyncedAt)}`}
                    </p>
                  </div>
                  {conn.connectionStatus === 'CONNECTED' && (
                    <button
                      onClick={() => handleDisconnect(conn.myDataConnectionId)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-red-500 border border-red-200 hover:bg-red-50 transition-colors"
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

      {/* ─── 로그아웃 ─── */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
        >
          <div className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center">
            <LogOut className="w-4 h-4 text-red-500" />
          </div>
          <span className="flex-1 text-sm font-semibold text-foreground">로그아웃</span>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </PageContainer>
  );
}
