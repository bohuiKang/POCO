import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronRight, 
  Wallet, 
  CreditCard, 
  PieChart, 
  Settings2, 
  Bell, 
  ShieldCheck, 
  LogOut,
  User,
  BadgeDollarSign
} from 'lucide-react';
import { useUserStore } from '@/store/useUserStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useBudgetStore } from '@/store/useBudgetStore';
import { AmountText } from '@/components/common/AmountText';

export default function MyPage() {
  const navigate = useNavigate();
  const { user, isLoading, fetchUser } = useUserStore();
  const { salary } = useBudgetStore();
  const authStore = useAuthStore();

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-pulse">
        <div className="w-16 h-16 bg-muted rounded-full mb-4" />
        <div className="w-32 h-4 bg-muted rounded mb-2" />
        <div className="w-24 h-3 bg-muted rounded" />
      </div>
    );
  }

  const SettingItem = ({ icon: Icon, title, onClick, destructive = false, badge }: any) => (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 bg-white/50 active:bg-slate-50 transition-all group"
    >
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
          destructive ? 'bg-red-50 text-red-500' : 'bg-slate-100 text-slate-600 group-hover:bg-primary/10 group-hover:text-primary transition-colors'
        }`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className={`text-[15px] font-bold ${destructive ? 'text-red-500' : 'text-foreground'}`}>
          {title}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {badge && (
          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
            badge === 'OPEN' ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'
          }`}>
            {badge}
          </span>
        )}
        {!destructive && <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary transition-colors" />}
      </div>
    </button>
  );

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 -mx-4 pb-20 animate-in fade-in duration-500">
      {/* Profile Card */}
      <section className="px-6 pt-8 pb-6 bg-white border-b border-slate-200/60 shadow-sm">
        <div className="flex items-center gap-5 mb-8">
          <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center shadow-lg shadow-slate-900/10">
            <User className="w-8 h-8 text-white" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-foreground tracking-tight">{user?.name || '사용자'}님</h2>
              <div className="px-2 py-0.5 bg-primary/10 rounded-lg">
                <span className="text-[10px] font-black text-primary uppercase tracking-tighter">Premium</span>
              </div>
            </div>
            <p className="text-sm font-bold text-muted-foreground">{user?.phoneNumber || '010-0000-0000'}</p>
          </div>
        </div>

        {/* Salary Status Widget */}
        <div className="p-5 bg-slate-900 rounded-[28px] text-white flex items-center justify-between shadow-xl shadow-slate-900/10 active:scale-[0.98] transition-all cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center">
              <BadgeDollarSign className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-0.5">Monthly Salary</p>
              <p className="text-lg font-black"><AmountText amount={salary} showSign={false} /></p>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      </section>

      {/* Settings Sections */}
      <div className="space-y-6 mt-6 pb-12">
        <section>
          <h3 className="px-6 mb-2 text-[11px] font-black text-slate-400 uppercase tracking-widest">계좌 및 자산</h3>
          <div className="bg-white border-y border-slate-200/60 divide-y divide-slate-100">
            <SettingItem icon={Wallet} title="연동 계좌 관리" onClick={() => navigate('/my/accounts')} />
            <SettingItem icon={CreditCard} title="주거래 통장 설정" onClick={() => navigate('/my/primary-account')} />
          </div>
        </section>

        <section>
          <h3 className="px-6 mb-2 text-[11px] font-black text-slate-400 uppercase tracking-widest">예산 및 소비</h3>
          <div className="bg-white border-y border-slate-200/60 divide-y divide-slate-100">
            <SettingItem icon={PieChart} title="급여 정보 수정" onClick={() => navigate('/my/salary')} />
            <SettingItem 
              icon={Settings2} 
              title="예산 비율 설정" 
              onClick={() => navigate('/my/budget-ratio')}
            />
          </div>
        </section>

        <section>
          <h3 className="px-6 mb-2 text-[11px] font-black text-slate-400 uppercase tracking-widest">알림 및 보안</h3>
          <div className="bg-white border-y border-slate-200/60 divide-y divide-slate-100">
            <SettingItem icon={Bell} title="알림 설정" onClick={() => {}} />
            <SettingItem icon={ShieldCheck} title="인증 및 보안" onClick={() => {}} />
          </div>
        </section>

        <section className="mt-4">
          <div className="bg-white border-y border-slate-200/60">
            <SettingItem icon={LogOut} title="로그아웃" onClick={() => authStore.logout()} destructive />
          </div>
        </section>
      </div>
    </div>
  );
}
