import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { PATHS } from '@/router/paths';

/**
 * 인증된 사용자만 접근 가능한 라우트 래퍼.
 * 미인증 사용자는 온보딩 페이지로 리다이렉트합니다.
 */
export default function PrivateRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to={PATHS.ONBOARDING} replace />;
  }

  return <Outlet />;
}
