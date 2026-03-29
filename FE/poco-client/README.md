# Frontend Engineering — 'poco' 모바일 자산 관리 서비스

## 역할 개요

Spring Boot와 Python 서버로 구성된 백엔드와 연동하여 'poco' 서비스의 프론트엔드를 구현했습니다.
주요 구현 범위는 마이데이터 연동 기반 온보딩, 금융 데이터 시각화, PIN 재인증 UI, 모바일 PWA 환경 구성입니다.

---

## 🔄 데이터 흐름

```
User Action → React Component → Zustand Store Action
                                      ↓
                             Axios Service (apiClient)
                              ↙              ↘
                   Spring Boot API        Python API
                   (인증/자산 관리)        (투자/시세)
                              ↘              ↙
                             Zustand Store (상태 반영)
                                      ↓
                             React Component (렌더링)
```

- **Component → Store**: UI 이벤트를 Store action으로 전달
- **Store → Service**: Store action 내에서 Axios를 통해 API 호출
- **Service → Store**: 응답 데이터를 FE 도메인 모델로 변환 후 상태 업데이트
- **Store → Component**: 상태 변경에 따른 리렌더링 (Recharts 포함)

---

## 🛠️ 기술 스택

| 기술 | 도입 이유 |
| :--- | :--- |
| **React 19** | 선언적 컴포넌트 구조를 기반으로 재사용 가능한 UI를 구성하기 위해 사용 |
| **TypeScript** | API 응답과 화면 상태를 타입으로 관리해 개발 시점의 안정성과 유지보수성을 높이기 위해 사용 |
| **Vite** | 빠른 HMR로 개발 생산성 향상, ESM 기반 최적화 빌드 |
| **Zustand** | 온보딩 단계, 인증 상태, 공통 화면 상태를 보일러플레이트 없이 가볍게 관리하기 위해 사용 |
| **Tailwind CSS v4** | 유틸리티 클래스 기반 스타일링으로 컴포넌트 단위 빠른 UI 개발 |
| **Recharts** | React 컴포넌트 기반으로 지출 도넛 차트, 월별 소비 추이 바 차트 등을 구현 |
| **Axios** | 요청/응답 인터셉터를 기반으로 JWT 자동 삽입, 401 응답 시 RTR, 대기 요청 재처리 로직을 중앙화하기 위해 사용 |
| **Lottie** | 로딩/완료 상태 화면에 JSON 기반 경량 애니메이션을 적용해 전환 경험을 보완하기 위해 사용 |

---

## 📌 주요 구현 내용

- **금융 데이터 시각화**: Recharts를 사용하여 카테고리별 지출 비중(도넛 차트), 월별 소비 추이(바 차트) 렌더링
- **다단계 온보딩 플로우**: 1원 계좌 인증 → 본인 확인 → PIN 설정 → 마이데이터 연동으로 이어지는 다단계 스텝 관리. 중간 이탈 시 `onboarding/status` API 조회로 이전 단계부터 재개 가능
- **AI 예산 추천 UI**: 마이데이터 연동 후 AI 추천 API 응답을 받아 카테고리별 예산안 조회·수정·확정 인터페이스 제공
- **PIN 재인증 기반 주문/이체 플로우**: 이체 및 투자 주문 시 셔플 키패드(6자리)로 PIN을 입력받고, 백엔드 검증 API 호출 후 주문 요청 플로우를 진행하도록 구현
- **Mobile-First 레이아웃**: 모바일 우선 레이아웃을 기반으로 주요 화면을 모바일 뷰포트에 맞게 최적화하고 `vite-plugin-pwa`로 PWA 설정 적용
- **실시간 시세 화면**: WebSocket(`/ws/indicators/{stockCode}`)으로 Python 서버에서 캔들 데이터·RSI·MA 수신, `useStockWebSocket` 훅으로 추상화하여 CandleChart 컴포넌트에 전달
