import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { ListRow } from '@/components/common/ListRow';
import { useUserStore } from '@/store/useUserStore';
import { useAuthStore } from '@/store/useAuthStore';

export default function MyPage() {
  const navigate = useNavigate();
  const { user, isLoading, fetchUser } = useUserStore();
  const authStore = useAuthStore();

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 mt-20 text-muted-foreground">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-4" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background -mx-4 -mb-4 pb-4">
      {user ? (
        <>
          <div className="card-vitality p-6 mt-4 mx-4 mb-4">
            <h2 className="typo-amount leading-snug">
              {user.name}님,<br />환영합니다!
            </h2>
            <p className="typo-caption mt-2">{user.phoneNumber}</p>
          </div>
          
          <div className="card-vitality mx-4 mb-4 overflow-hidden flex-1">
            <ListRow title="연동 계좌 관리" onClick={() => navigate('/my/accounts')} />
            <ListRow title="급여 정보 수정" onClick={() => navigate('/my/salary')} />
            <ListRow title="예산 비율 설정" onClick={() => navigate('/my/budget-ratio')} />
            <ListRow title="주거래 통장 관리" onClick={() => navigate('/my/primary-account')} />
            <ListRow title="카테고리 관리" onClick={() => navigate('/my/categories')} />
            <div className="h-px bg-secondary my-2 mx-4" />
            <ListRow title="고객센터" onClick={() => alert('고객센터 안내 페이지 준비 중')} />
            <ListRow title="이용약관" onClick={() => alert('이용약관 모달 준비 중')} />
            <ListRow title="로그아웃" onClick={() => authStore.logout()} className="text-destructive font-medium" />
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center p-4">
          <EmptyState 
            title="로그인이 필요합니다"
            description="내 정보와 설정을 관리하려면 먼저 로그인해주세요."
            actionLabel="로그인하러 가기"
            onActionClick={() => console.log('로그인 화면 이동')}
            className="card-vitality w-full"
          />
        </div>
      )}
    </div>
  );
}
