Frontend Engineering — 모바일 통합 자산 관리 플랫폼 'poco'

역할 개요
사용자의 지출 패턴을 분석하여 맞춤형 자산 관리 경험을 제공하는 'poco'의 프론트엔드를 구축했습니다. 직관적인 데이터 시각화, 보안 중심의 투자 프로세스, 그리고 모바일 최적화를 통해 사용자 중심의 금융 플랫폼을 구현하는 데 집중했습니다.


🔄 데이터 흐름

```mermaid
graph TD
    User([사용자 인터랙션]) --> UI[React Components]
    UI --> Store[Zustand Stores]
    Store --> Service[Service Layer / Axios]
    Service --> API_Core[Backend API - Spring Boot]
    Service --> API_Stock[Stock History API - Python]
    API_Core --> Service
    API_Stock --> Service
    Service --> Store
    Store --> UI
    UI --> Charts[Recharts Visualization]
```

**Ingestion**: 사용자 액션(지출 조회, 투자 주문 등)을 감지하고 Axios 기반의 `apiClient`를 통해 백엔드(Spring Boot & Python) 서비스와 통신하여 데이터를 수신.

**Processing**: 수신된 원천 데이터를 FE 도메인 모델(MonthlyReport, EtfProduct 등)로 변환하고, Zustand 스토어를 통해 상태를 관리하며 지출 통계 및 투자 수익률 등을 계산.

**Serving**: 계산된 데이터를 Recharts를 통해 동적 차트로 렌더링하고, PIN 기반의 보안 인증 과정을 거쳐 최종적인 투자 주문 및 자산 관리 기능을 전달.



🛠️ 기술 스택 및 선택 이유



기술
선택 이유




React 19
최신 렌더링 최적화(Compiler) 및 선언적 UI 컴포넌트 개발을 통한 유지보수성 극대화


TypeScript
코드 안정성 확보 및 API 스펙 기반의 타입 정의를 통한 개발 효율성 증대


Vite
빠른 HMR(Hot Module Replacement)과 최적화된 빌드 속도로 개발 생산성 향상


Zustand
가볍고 직관적인 상태 관리 라이브러리로 복잡한 자산 및 인증 상태를 투명하게 관리


Tailwind CSS v4
유틸리티 우선 CSS 프레임워크를 활용해 일관된 디자인 시스템과 빠른 스타일링 구현


Recharts
React 친화적인 차트 라이브러리로 복잡한 금융 데이터를 직관적인 시각 자료로 변환


Axios
인터셉터를 활용한 공통 에러 처리 및 인증 토큰 관리 자동화 시스템 구축





📌 주요 구현 내용


**데이터 시각화 (Financial Dashboard)**: Recharts를 활용하여 카테고리별 지출 도넛 차트 및 월별 소비 추이 히스토그램 구현

**보안 투자 프로세스**: PIN 번호 검증 기반의 API 세션 관리와 투자 주문(매수/매도) 워크플로우 개발

**모바일 최적화 (Mobile-First)**: 모바일 환경에 최적화된 레이아웃 및 인터랙션 구현 (PWA 연동 준비 완료)

**모듈화된 서비스 아키텍처**: API 통신부와 비즈니스 로직을 분리한 Service Layer 설계를 통해 코드 재사용성 및 가독성 확보

**실시간 시세 연동**: Python API와의 연동을 통한 종목별 히스토리 데이터 시각화 및 ETF 추천 시스템 구현
