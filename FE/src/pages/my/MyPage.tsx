import { useEffect } from 'react';
import { EmptyState } from '@/components/common/EmptyState';
import { ListRow } from '@/components/common/ListRow';
import { useUserStore } from '@/store/useUserStore';
import { useAuthStore } from '@/store/useAuthStore';

export default function MyPage() {
  const { user, isLoading, fetchUser } = useUserStore();
  const authStore = useAuthStore();

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 mt-20 text-slate-400">
        <div className="animate-spin w-8 h-8 border-4 border-[var(--toss-blue)] border-t-transparent rounded-full mb-4" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 -mx-4 -mb-4 pb-4">
      {user ? (
        <>
          <div className="px-6 py-8 bg-white shrink-0 mb-2">
            <h2 className="text-2xl font-bold text-foreground leading-snug">
              {user.name}님,<br />환영합니다!
            </h2>
            <p className="text-sm text-slate-500 mt-2 font-medium">{user.phoneNumber}</p>
          </div>
          
          <div className="bg-white flex-1">
            <ListRow title="설정" onClick={() => console.log('설정')} />
            <ListRow title="고객센터" onClick={() => console.log('고객센터')} />
            <ListRow title="이용약관" onClick={() => console.log('약관')} />
            <ListRow title="로그아웃" onClick={() => authStore.logout()} className="text-[var(--toss-red)]" />
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center p-4">
          <EmptyState 
            title="로그인이 필요합니다"
            description="내 정보와 설정을 관리하려면 먼저 로그인해주세요."
            actionLabel="로그인하러 가기"
            onActionClick={() => console.log('로그인 화면 이동')}
            className="w-full bg-white rounded-2xl shadow-sm border border-slate-100"
          />
        </div>
      )}
    </div>
  );
}
