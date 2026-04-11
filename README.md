# 🪞 요지경 (Poco)

![Intro](./exec/Intro.png)
> **AI 기반 개인 금융 관리 서비스** — 소비 패턴 분석, 예산 자동 분배, 카드 추천, 투자까지 한 곳에서

---

## 📌 프로젝트 개요

**요지경(Poco)** 은 사용자의 금융 데이터를 연동하여 소비를 분류하고, AI가 예산을 자동으로 분배해 주며, 맞춤형 카드 추천과 투자 기능까지 제공하는 **올인원 핀테크 플랫폼**입니다.

- 🏦 마이데이터 기반 다중 계좌 연동 및 거래 자동 분류
- 🤖 LangGraph Agent 기반 AI 예산 분배 / 월간 소비 리포트 / 카드 추천
- 💳 RAG(Retrieval-Augmented Generation)를 활용한 개인화 카드 추천
- 📈 ETF 실시간 투자 및 비상금 파킹통장 관리
- 📲 모바일 최적화 PWA 지원

---

## 🛠 기술 스택

### Frontend
| 분류 | 기술 |
|------|------|
| Framework | React 19 + TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 |
| 상태 관리 | Zustand |
| 차트 | Recharts |
| 라우팅 | React Router DOM v7 |
| 애니메이션 | Lottie React |
| PWA | vite-plugin-pwa |

### Backend
| 분류 | 기술 |
|------|------|
| Core API | Spring Boot 3.5 (Java 17) |
| ORM | Spring Data JPA + Flyway |
| 인증 | Spring Security + JWT |
| 금융 샌드박스 | Spring Boot (fin 모듈) |
| 투자 서버 | Spring Boot (invest 모듈) |
| 실시간 데이터 | Spring WebSocket |
| 메시지 큐 | Apache Kafka |
| 캐시 | Redis |
| API 문서 | Springdoc OpenAPI (Swagger) |
| SMS | Solapi |

### AI Server
| 분류 | 기술 |
|------|------|
| Framework | FastAPI + Uvicorn |
| AI Orchestration | LangGraph + LangChain |
| LLM | SSAFY GMS API (OpenAI 호환) |
| Embedding | GMS Embedding API |
| Vector Store | ChromaDB |
| DB 접근 | SQLAlchemy + asyncpg |
| 데이터 검증 | Pydantic v2 |

### Data Engineering
| 분류 | 기술 |
|------|------|
| 실시간 스트리밍 | Apache Kafka Consumer |
| 캐시 | Redis |
| Runtime | Python (FastAPI) |

### Infra
| 분류 | 기술 |
|------|------|
| DB | PostgreSQL (AWS RDS) |
| 컨테이너 | Docker + Docker Compose |
| 리버스 프록시 | Nginx |
| CI/CD | Jenkins |
| SSL | Let's Encrypt |

---

## 📁 프로젝트 구조

```
S14P21B103/
├── FE/                          # 프론트엔드 (React + TypeScript)
│   └── poco-client/             # Vite 기반 PWA 클라이언트
│       └── src/
│           ├── components/      # 공통 컴포넌트
│           ├── pages/           # 화면 단위 페이지
│           └── store/           # Zustand 전역 상태
│
├── BE/                          # 백엔드 (Spring Boot)
│   ├── core/                    # 핵심 API 서버 (포트 8080)
│   │   └── src/main/java/com/poco/
│   │       ├── domain/          # 도메인별 Controller, Service, Repository
│   │       └── global/          # 공통 설정, 보안, 예외 처리
│   ├── fin/                     # 금융 샌드박스 서버 (포트 8081)
│   └── invest/                  # 투자 Java 서버 (포트 8082)
│
├── AI/                          # AI 서버 (FastAPI, 포트 8800)
│   └── app/
│       ├── agent/               # LangGraph 기반 AI 에이전트
│       ├── services/            # RAG 검색, DB 조회, 카드 매칭
│       ├── models/              # Pydantic 요청/응답 스키마
│       └── db/                  # asyncpg DB 세션
│
├── DE/                          # 데이터 엔지니어링
│   ├── invest/                  # Kafka 기반 실시간 주가 스트리밍 (포트 8000)
│   └── card/                    # 카드 데이터 처리
│
├── docs/                        # ERD 및 문서
├── nginx/                       # Nginx 리버스 프록시 설정
├── gif/                         # 기능 소개 GIF
├── Jenkinsfile                  # CI/CD 파이프라인 정의
└── docker-compose.yml           # 전체 서비스 컨테이너 구성
```

---

## 🗄 ERD

> 아래 위치에 ERD 이미지를 삽입해 주세요.

POCO 프로젝트는 **5개 스키마**로 분리된 다중 스키마 구조를 사용합니다.

| 스키마 | 설명 |
|--------|------|
| `poco_core` | 사용자, 계좌, 예산, 거래, 리포트, 알림 |
| `analytics` | AI 피처 데이터, 월간/주간 통계 |
| `bank_integration` | 마이데이터 연동, 카드 상품 정보 |
| `bank_ledger` | 실제 은행 원장 (샌드박스) |
| `invest` | ETF 투자, 보유 종목, 주문 내역 |

<!-- ERD 이미지 삽입 위치 -->
![ERD 이미지](./exec/erd.jpg)

---

## 🏗 아키텍처 로드맵

> 아래 위치에 아키텍처 다이어그램 이미지를 삽입해 주세요.

<!-- 아키텍처 이미지 삽입 위치 -->
![아키텍처 다이어그램](./exec/architecture.jpg)

---

## 🎬 기능 소개

### 🚀 온보딩 — AI 예산 자동 설정

온보딩 과정에서 고객의 계좌를 연동하고, AI가 전월 소비 패턴을 분석하여 카테고리별 예산을 자동으로 분배합니다.

| 온보딩 1 | 온보딩 2 | 온보딩 3 |
|:---:|:---:|:---:|
| ![온보딩 1](./exec//gif/onboarding_1.gif) | ![온보딩 2](./exec//gif/onboarding_2.gif) | ![온보딩 3](./exec//gif/onboarding_3.gif) |

---

### 🏠 홈 — 대시보드 및 소비 현황

메인 홈 화면에서 계좌 잔액, 이번 달 소비 현황, 예산 달성률을 한눈에 확인합니다.

| 홈 화면 1 | 홈 화면 2 |
|:---:|:---:|
| ![홈 1](./exec//gif/home.png) | ![홈 2](./exec//gif/home2.png) |

---

### 💸 이체 — 빠른 송금

등록된 계좌로 간편하게 이체합니다.

| 이체 |
|:---:|
| ![이체](./exec//gif/transfer.gif) |

---

### 💰 급여 — 월급 자동 분배

월급 수령 시 설정된 예산 계획에 따라 계좌별로 자동 분배 제안을 제공합니다.

| 급여 |
|:---:|
| ![급여](./exec//gif/salary.png) |

---

### 💳 카드 — AI 맞춤 카드 추천

사용자의 소비 패턴을 기반으로 RAG 기술을 활용하여 가장 혜택이 높은 카드를 추천합니다.

| 카드 추천 |
|:---:|
| ![카드 추천](./exec/gif/card.gif) |

---

### 📊 리포트 — 월간 소비 분석

한 달간의 소비 데이터를 AI가 심층 분석하여 인사이트, 위험 경고, 행동 제안을 포함한 리포트를 생성합니다.

| 리포트 |
|:---:|
| ![리포트](./exec//gif/report.gif) |

---

### 📈 투자 — ETF 실시간 투자

실시간 주가 스트리밍을 기반으로 ETF를 매수/매도하고 수익률을 확인합니다.

| 투자 |
|:---:|
| ![투자](./exec//gif/invest.gif) |


