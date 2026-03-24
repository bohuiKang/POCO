import { cn } from '@/lib/utils';
import { getBankImage, getBankColor } from '@/lib/bankUtils';

interface BankIconProps {
  /** 은행명(한글) 또는 기관 ID(영문) */
  bankName: string;
  /** 컨테이너 크기 className (기본 w-12 h-12) */
  size?: string;
  /** 추가 className */
  className?: string;
}

/**
 * 재사용 가능한 은행 아이콘 컴포넌트
 * - 로고 있으면: 흰 배경 원형 컨테이너에 img 표시
 * - 로고 없으면: 은행 대표 색상 배지 + 첫 글자 폴백
 */
export default function BankIcon({ bankName, size = 'w-12 h-12', className }: BankIconProps) {
  const logoSrc = getBankImage(bankName);
  const colorClass = getBankColor(bankName);
  const initial = bankName.charAt(0).toUpperCase();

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
          alt={`${bankName} 로고`}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  // 폴백: 은행 대표 색상 배지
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
