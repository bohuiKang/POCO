import { cn } from '@/lib/utils';
import { getInstitutionImage, getInstitutionColor } from '@/lib/institutionUtils';
import type { InstitutionType } from '@/lib/institutionUtils';

export interface InstitutionIconProps {
  /** 기관 명칭 또는 ID (은행: 'shinhan'/'신한은행', 증권: '240'/'삼성증권', 카드: '삼성카드') */
  name: string;
  /** 기관 유형 */
  type: InstitutionType;
  /** 컨테이너 크기 className (기본: w-12 h-12) */
  size?: string;
  /** 추가 className */
  className?: string;
}

/**
 * 재사용 가능한 금융 기관 아이콘 컴포넌트 (은행 / 증권사 / 카드사)
 * - 로고 있으면: 흰 배경 rounded-xl 컨테이너에 img 표시
 * - 로고 없으면: 기관 대표 색상 배지 + 첫 글자 폴백
 *
 * @example
 * // 은행
 * <InstitutionIcon type="bank" name="신한은행" size="w-10 h-10" />
 * // 증권사 (ID 코드 허용)
 * <InstitutionIcon type="invest" name="240" />
 * // 카드사
 * <InstitutionIcon type="card" name="삼성카드" />
 */
export default function InstitutionIcon({
  name,
  type,
  size = 'w-12 h-12',
  className,
}: InstitutionIconProps) {
  const logoSrc = getInstitutionImage(name, type);
  const colorClass = getInstitutionColor(name, type);
  const initial = name.charAt(0).toUpperCase();

  if (logoSrc) {
    return (
      <div
        className={cn(
          'rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0 overflow-hidden p-1.5',
          size,
          className
        )}
      >
        <img
          src={logoSrc}
          alt={`${name} 로고`}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  // 폴백: 기관 대표 색상 배지 + 첫 글자
  return (
    <div
      className={cn(
        'rounded-xl flex items-center justify-center shrink-0 font-bold text-sm',
        colorClass,
        size,
        className
      )}
    >
      {initial}
    </div>
  );
}
