/**
 * @deprecated 이 파일은 institutionUtils.ts로 통합 예정입니다.
 * 신규 개발 시 institutionUtils.ts를 사용하세요.
 * 기존 import를 유지하기 위해 삭제하지 않으며, institutionUtils.ts 안정화 후 삭제됩니다.
 */

// ─── 은행 로고 이미지 임포트 (Vite 번들링) ───────────────────────────────────
import hana from '@/assets/banks/hana.png';
import ibk from '@/assets/banks/ibk.svg';
import kakao from '@/assets/banks/kakao.png';
import kb from '@/assets/banks/kb.png';
import nh from '@/assets/banks/nh.svg';
import shinhan from '@/assets/banks/shinhan.png';
import toss from '@/assets/banks/toss.png';
import woori from '@/assets/banks/woori.png';
import kbank from '@/assets/banks/kbank.png';
import kdb from '@/assets/banks/kdb.png';
import suhyup from '@/assets/banks/suhyup.jpg';


/**
 * 기관 ID 또는 한글 은행명 → 로고 이미지 URL
 * API 응답 bankName(한글) 또는 내부 institution id(영문) 모두 허용
 */
const BANK_IMAGE_MAP: Record<string, string> = {
  // 영문 ID (MyDataConnectionStep INSTITUTIONS id)
  shinhan,
  kb,
  woori,
  hana,
  nh,
  kakao,
  toss,
  ibk,
  kbank,
  kdb,
  suhyup,

  // 한글 은행명 (AccountSelectionStep API 응답 bankName)
  신한: shinhan,
  신한은행: shinhan,
  국민: kb,
  국민은행: kb,
  KB국민: kb,
  'KB국민은행': kb,
  우리: woori,
  우리은행: woori,
  하나: hana,
  하나은행: hana,
  농협: nh,
  'NH농협': nh,
  'NH농협은행': nh,
  카카오: kakao,
  카카오뱅크: kakao,
  토스: toss,
  토스뱅크: toss,
  IBK: ibk,
  기업: ibk,
  IBK기업은행: ibk,
  케이뱅크: kbank,
  K뱅크: kbank,
  KDB: kdb,
  산업은행: kdb,
  수협: suhyup,
  수협은행: suhyup,
};

/** 배지 배경색 (로고 없을 때 폴백) */
const BANK_COLOR_MAP: Record<string, string> = {
  신한: 'bg-blue-800 text-white',
  KB: 'bg-yellow-600 text-white',
  국민: 'bg-yellow-600 text-white',
  우리: 'bg-green-700 text-white',
  하나: 'bg-emerald-600 text-white',
  NH: 'bg-green-600 text-white',
  농협: 'bg-green-600 text-white',
  카카오: 'bg-yellow-400 text-black',
  토스: 'bg-blue-600 text-white',
  IBK: 'bg-blue-900 text-white',
  케이뱅크: 'bg-green-600 text-white',
  K뱅크: 'bg-green-600 text-white',
  KDB: 'bg-blue-900 text-white',
  산업은행: 'bg-blue-900 text-white',
  수협: 'bg-green-600 text-white',
  수협은행: 'bg-green-600 text-white',
};

/**
 * 은행명 또는 기관 ID로 로고 이미지 URL 반환.
 * 매핑 없으면 null 반환 → BankIcon에서 폴백 처리
 */
export function getBankImage(nameOrId: string): string | null {
  return BANK_IMAGE_MAP[nameOrId] ?? null;
}

/**
 * 은행명으로 배지 배경색 반환.
 * 로고 없을 때 첫 글자 + 색상 배지 표시용.
 */
export function getBankColor(nameOrId: string): string {
  for (const [key, color] of Object.entries(BANK_COLOR_MAP)) {
    if (nameOrId.includes(key)) return color;
  }
  return 'bg-slate-200 text-slate-600';
}
