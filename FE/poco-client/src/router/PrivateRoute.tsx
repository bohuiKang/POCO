import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { PATHS } from '@/router/paths';

/**
 * 인증된 사용자만 접근 가능한 라우트 래퍼.
 * - isAuthenticated: 본인인증/신원확인 완료 (Level 1)
 * - pinVerified: PIN 확인 완료 (Level 2) ← 이 두 가지 모두 필요
 * 미충족 시 /onboarding으로 리다이렉트.
 */
export default function PrivateRoute() {
  const { isAuthenticated, pinVerified } = useAuthStore();

  if (!isAuthenticated || !pinVerified) {
    return <Navigate to={PATHS.ONBOARDING} replace />;
  }

  return <Outlet />;
}

