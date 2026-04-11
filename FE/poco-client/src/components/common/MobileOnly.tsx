import { type ReactNode } from 'react';

interface MobileOnlyProps {
  children: ReactNode;
}

/**
 * 전역 모바일 뷰어 레이아웃 래퍼.
 * 화면 크기가 아무리 커져도 컨텐츠가 스마트폰 너비(max-w-md)를 넘지 않고 가운데 정렬(mx-auto)되도록 제한합니다.
 */
export default function MobileOnly({ children }: MobileOnlyProps) {
  // 바깥 배경은 옅은 회색(bg-slate-100), 안쪽 앱 화면은 흰색(bg-white), 최소 높이는 동적 뷰포트(min-h-dvh)
  return (
    <div className="w-full flex justify-center bg-slate-100 min-h-dvh overflow-x-auto">
      <div className="w-full max-w-[430px] min-w-[300px] bg-white min-h-dvh relative">
        {children}
      </div>
    </div>
  );
}
