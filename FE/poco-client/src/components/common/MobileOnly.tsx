import { useEffect, useState, type ReactNode } from 'react';
import DesktopBlockPage from './DesktopBlockPage';

/** 모바일 너비 기준 (px). 이 값보다 크면 차단 페이지 표시. */
const MOBILE_BREAKPOINT = 768;

interface MobileOnlyProps {
  children: ReactNode;
}

/**
 * 모바일 전용 래퍼.
 * 화면 너비가 MOBILE_BREAKPOINT 이상이면 DesktopBlockPage를 표시합니다.
 * 디자인 변경은 DesktopBlockPage.tsx를 수정하세요.
 */
export default function MobileOnly({ children }: MobileOnlyProps) {
  const [isDesktop, setIsDesktop] = useState(
    () => window.innerWidth >= MOBILE_BREAKPOINT
  );

  useEffect(() => {
    const handler = () => setIsDesktop(window.innerWidth >= MOBILE_BREAKPOINT);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  if (isDesktop) return <DesktopBlockPage />;

  return <>{children}</>;
}
