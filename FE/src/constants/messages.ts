export const ERROR_MESSAGES = {
  NETWORK: "네트워크 연결 상태를 확인해주세요.",
  UNAUTHORIZED: "로그인이 필요한 서비스입니다.",
  FORBIDDEN: "접근 권한이 없습니다.",
  NOT_FOUND: "요청하신 정보를 찾을 수 없습니다.",
  SERVER: "서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
  UNKNOWN: "알 수 없는 오류가 발생했습니다.",
} as const;

export const SUCCESS_MESSAGES = {
  LOGIN: "로그인되었습니다.",
  LOGOUT: "로그아웃되었습니다.",
  SAVE: "저장되었습니다.",
} as const;
