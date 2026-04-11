import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageContainerProps {
  children: ReactNode;
  className?: string;
  /** false로 설정 시 패딩 없음 (전체 너비 콘텐츠 등) */
  withPadding?: boolean;
}

/**
 * 페이지별 공통 컨테이너
 * - 기본 좌우 패딩(px-4) + 상하 여백 적용
 * - 일관된 레이아웃 유지
 */
export default function PageContainer({
  children,
  className,
  withPadding = true,
}: PageContainerProps) {
  return (
    <div
      className={cn(
        'relative flex w-full flex-col',
        withPadding && 'px-4 pt-6 pb-10',
        className
      )}
    >
      {children}
    </div>
  );
}
