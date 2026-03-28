// ─── 타입 정의 ────────────────────────────────────────────────────────────────
export type InstitutionType = 'bank' | 'invest' | 'card';

// ─── 은행 로고 이미지 임포트 (기존 bankUtils.ts와 동일) ───────────────────────
import hana from '@/assets/banks/hana.png';
import ibk from '@/assets/banks/ibk.svg';
import kakaoBank from '@/assets/banks/kakao.png';
import kb from '@/assets/banks/kb.png';
import nh from '@/assets/banks/nh.svg';
import shinhanBank from '@/assets/banks/shinhan.png';
import toss from '@/assets/banks/toss.png';
import woori from '@/assets/banks/woori.png';
import kbank from '@/assets/banks/kbank.png';
import kdb from '@/assets/banks/kdb.png';
import suhyup from '@/assets/banks/suhyup.jpg';

// ─── 증권사 로고 이미지 임포트 ────────────────────────────────────────────────
// 실제 에셋 파일: src/assets/invest/
import samsungInvest from '@/assets/invest/samsung.png';   // 삼성증권
import mireaInvest from '@/assets/invest/mirea.png';       // 미래에셋증권
import shinhanInvest from '@/assets/invest/shinhan.png';   // 신한투자증권
import nhInvest from '@/assets/invest/nh.svg';             // NH투자증권
import koreaiInvest from '@/assets/invest/koreai.png';     // 한국투자증권
import kiwoonInvest from '@/assets/invest/kiwoon.png';     // 키움증권
import kbInvest from '@/assets/invest/kb.png';             // KB증권

// ─── 카드사 로고 이미지 임포트 ────────────────────────────────────────────────
// 실제 에셋 파일: src/assets/card/
import samsungCard from '@/assets/card/samsung.png';       // 삼성카드
import shinhanCard from '@/assets/card/shinhan.png';       // 신한카드
import kbCard from '@/assets/card/kb.png';                 // KB국민카드
import hanaCard from '@/assets/card/hana.png';             // 하나카드
import nhCard from '@/assets/card/nh.svg';                 // NH농협카드
import kakaoCard from '@/assets/card/kakao.png';           // 카카오뱅크
import kgCard from '@/assets/card/kg.png';                 // KG모빌리언스
import mgCard from '@/assets/card/mg.png';                 // MG새마을금고
import postCard from '@/assets/card/post.jpg';             // 우체국
import hyundaiCard from '@/assets/card/hyundai.jpg';       // 현대카드
import lotteCard from '@/assets/card/lotte.png';           // 롯데카드
import bcCard from '@/assets/card/bc.png';                 // BC카드

// ─────────────────────────────────────────────────────────────────────────────
// 1. 은행
// ─────────────────────────────────────────────────────────────────────────────
const BANK_IMAGE_MAP: Record<string, string> = {
  // 영문 ID
  shinhan: shinhanBank, kb, woori, hana, nh, kakao: kakaoBank,
  toss, ibk, kbank, kdb, suhyup,
  // 한글 은행명
  신한: shinhanBank, 신한은행: shinhanBank,
  국민: kb, 국민은행: kb, 'KB국민': kb, 'KB국민은행': kb,
  우리: woori, 우리은행: woori,
  하나: hana, 하나은행: hana,
  농협: nh, 'NH농협': nh, 'NH농협은행': nh, '농협은행': nh,
  카카오: kakaoBank, 카카오뱅크: kakaoBank,
  토스: toss, 토스뱅크: toss,
  IBK: ibk, 기업: ibk, IBK기업은행: ibk,
  케이뱅크: kbank, K뱅크: kbank,
  KDB: kdb, 산업은행: kdb,
  수협: suhyup, 수협은행: suhyup,
};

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
  KDB: 'bg-blue-900 text-white',
  산업은행: 'bg-blue-900 text-white',
  수협: 'bg-blue-700 text-white',
};

// ─────────────────────────────────────────────────────────────────────────────
// 2. 증권사 (2단계: ID -> 한글명 -> 이미지)
// ─────────────────────────────────────────────────────────────────────────────
/** 백엔드에서 내려주는 bankCode(숫자 문자열) -> 한글명 변환 레이어 */
const INVEST_CODE_MAP: Record<string, string> = {
  '240': '삼성증권',
  '238': '미래에셋증권',
  '278': '신한투자증권',
  '247': 'NH투자증권',
  '243': '한국투자증권',
  '264': '키움증권',
  '290': 'KB증권',
};

const INVEST_IMAGE_MAP: Record<string, string> = {
  삼성증권: samsungInvest,
  미래에셋증권: mireaInvest,
  신한투자증권: shinhanInvest,
  'NH투자증권': nhInvest,
  한국투자증권: koreaiInvest,
  키움증권: kiwoonInvest,
  'KB증권': kbInvest,
};

const INVEST_COLOR_MAP: Record<string, string> = {
  삼성증권: 'bg-blue-800 text-white',
  미래에셋증권: 'bg-orange-500 text-white',
  신한투자증권: 'bg-blue-700 text-white',
  'NH투자증권': 'bg-green-700 text-white',
  한국투자증권: 'bg-red-600 text-white',
  키움증권: 'bg-pink-700 text-white',
  'KB증권': 'bg-yellow-600 text-white',
};

// ─────────────────────────────────────────────────────────────────────────────
// 3. 카드사
// ─────────────────────────────────────────────────────────────────────────────
const CARD_IMAGE_MAP: Record<string, string> = {
  // API 응답명 (한글)
  삼성카드: samsungCard,
  신한카드: shinhanCard,
  'KB국민카드': kbCard,
  하나카드: hanaCard,
  'NH농협카드': nhCard,
  카카오뱅크: kakaoCard,
  'KG모빌리언스': kgCard,
  'MG새마을금고': mgCard,
  우체국: postCard,
  현대카드: hyundaiCard,
  롯데카드: lotteCard,
  'BC카드': bcCard,

  // MyDataConnectionStep용 영문/한글 혼합 ID
  'samsung-card': samsungCard,
  삼성: samsungCard,
  'shinhan-card': shinhanCard,
  신한: shinhanCard,
  'kb-card': kbCard,
  국민: kbCard,
  'hyundai-card': hyundaiCard,
  현대: hyundaiCard,
  'lotte-card': lotteCard,
  롯데: lotteCard,
  'bc-card': bcCard,
  'BC': bcCard,
};

const CARD_COLOR_MAP: Record<string, string> = {
  // API 응답명 (한글)
  삼성카드: 'bg-blue-700 text-white',
  신한카드: 'bg-blue-600 text-white',
  'KB국민카드': 'bg-yellow-600 text-white',
  하나카드: 'bg-emerald-600 text-white',
  'NH농협카드': 'bg-green-600 text-white',
  카카오뱅크: 'bg-yellow-400 text-black',
  'KG모빌리언스': 'bg-purple-600 text-white',
  'MG새마을금고': 'bg-teal-600 text-white',
  우체국: 'bg-red-600 text-white',
  현대카드: 'bg-black text-white',
  롯데카드: 'bg-red-500 text-white',
  'BC카드': 'bg-red-700 text-white',

  // MyDataConnectionStep용 영문/한글 혼합 ID
  'samsung-card': 'bg-blue-700 text-white',
  삼성: 'bg-blue-700 text-white',
  'shinhan-card': 'bg-blue-600 text-white',
  신한: 'bg-blue-600 text-white',
  'kb-card': 'bg-yellow-600 text-white',
  국민: 'bg-yellow-600 text-white',
  'hyundai-card': 'bg-black text-white',
  현대: 'bg-black text-white',
  'lotte-card': 'bg-red-500 text-white',
  롯데: 'bg-red-500 text-white',
  'bc-card': 'bg-red-700 text-white',
  'BC': 'bg-red-700 text-white',
};

// ─────────────────────────────────────────────────────────────────────────────
// 공통 유틸: 색상 폴백 로직 (exact match 우선 -> includes 후순위)
// ─────────────────────────────────────────────────────────────────────────────
function resolveColor(name: string, colorMap: Record<string, string>): string {
  // 1. Exact Match
  if (colorMap[name]) return colorMap[name];
  // 2. Includes Fallback
  for (const [key, color] of Object.entries(colorMap)) {
    if (name.includes(key)) return color;
  }
  // 3. 최종 폴백
  return 'bg-slate-200 text-slate-600';
}

// ─────────────────────────────────────────────────────────────────────────────
// 외부 노출 함수
// ─────────────────────────────────────────────────────────────────────────────

/**
 * 기관 명칭 또는 ID에 맞는 로고 이미지 경로를 반환합니다.
 * - invest 타입: bankCode("240") 또는 한글명("삼성증권") 모두 허용
 * - bank 타입: 영문 ID("shinhan") 또는 한글명("신한은행") 모두 허용
 * - card 타입: 발급사 명칭("삼성카드") 기준
 * @returns 이미지 경로 | null (null이면 폴백 처리 필요)
 */
export function getInstitutionImage(nameOrId: string, type: InstitutionType): string | null {
  if (type === 'invest') {
    const name = INVEST_CODE_MAP[nameOrId] ?? nameOrId;
    return INVEST_IMAGE_MAP[name] ?? null;
  }
  if (type === 'card') {
    return CARD_IMAGE_MAP[nameOrId] ?? null;
  }
  // bank
  return BANK_IMAGE_MAP[nameOrId] ?? null;
}

/**
 * 기관 명칭 또는 ID에 맞는 배지 배경색 Tailwind 클래스를 반환합니다.
 * - 이미지 폴백 상황에서 배경 색상 배지 + 첫 글자 표시에 사용
 * @returns Tailwind className 문자열 (항상 값 존재, 최종 폴백: 'bg-slate-200 text-slate-600')
 */
export function getInstitutionColor(nameOrId: string, type: InstitutionType): string {
  if (type === 'invest') {
    const name = INVEST_CODE_MAP[nameOrId] ?? nameOrId;
    return resolveColor(name, INVEST_COLOR_MAP);
  }
  if (type === 'card') {
    return resolveColor(nameOrId, CARD_COLOR_MAP);
  }
  // bank
  return resolveColor(nameOrId, BANK_COLOR_MAP);
}
