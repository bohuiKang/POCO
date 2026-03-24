import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface StickyBackHeaderProps {
  /** 헤더 타이틀 텍스트 */
  title: string;
  /** 뒤로가기 핸들러 (미지정 시 navigate(-1) 사용) */
  onBack?: () => void;
  /** 우측 추가 요소 (버튼 등) */
  rightElement?: ReactNode;
  /** 추가 className */
  className?: string;
}

/**
 * 서브 페이지 공통 sticky 헤더
 * 좌측 뒤로가기 + 중앙 타이틀 + 우측 선택 요소
 */
export default function StickyBackHeader({
  title,
  onBack,
  rightElement,
  className,
}: StickyBackHeaderProps) {
  const navigate = useNavigate();

  return (
    <header
      className={cn(
        'sticky top-0 z-20 bg-white/90 backdrop-blur-xl',
        'px-4 py-4 flex items-center gap-2 border-b border-slate-50',
        className
      )}
    >
      <button
        type="button"
        onClick={onBack ?? (() => navigate(-1))}
        className="p-2 -ml-1 hover:bg-slate-50 rounded-xl transition-colors shrink-0"
        aria-label="뒤로가기"
      >
        <ChevronLeft className="w-6 h-6 text-foreground" />
      </button>

      <h1 className="flex-1 text-xl font-black text-slate-900 tracking-tighter italic uppercase truncate">
        {title}
      </h1>

      {rightElement && <div className="shrink-0">{rightElement}</div>}
    </header>
  );
}
