# POCO AI Server

POCO 서비스의 핵심 AI 기능을 담당하는 **FastAPI 기반 AI 서버**입니다.  
LangGraph + LangChain 기반의 Agent 아키텍처로 구현되어 있으며, SSAFY GMS(OpenAI 호환) API를 통해 사용자의 금융 데이터를 분석하고 맞춤형 인사이트를 제공합니다.

---

## 🏗 아키텍처

```
Spring Boot (core)
    │
    │  REST (JSON)
    ▼
FastAPI AI Server
    ├── budget_recommend_routes  →  BudgetRecommendAgent (LangGraph)
    ├── monthly_report_routes    →  MonthlyReportAgent (LangGraph)
    └── routes (card-advise)     →  CardAdvisorAgent (LangGraph + RAG)
            │
            ├── SQLAlchemy (asyncpg) ──▶ PostgreSQL (RDS)
            └── ChromaDB ──────────────▶ GMS Embedding API
```

- **AI 서버가 DB를 직접 조회**: Spring이 데이터를 가공하여 넘기는 방식 대신, FastAPI가 SQLAlchemy `asyncpg`를 통해 PostgreSQL에 직접 비동기 접근하여 분석에 필요한 피처를 스스로 취합합니다.
- **LangGraph 기반 State Machine**: 각 AI 기능은 독립적인 LangGraph 그래프로 구현되어 있으며, LLM 생성 → JSON 검증 → 재시도(최대 3회)의 흐름을 노드 단위로 관리합니다.
- **RAG(Retrieval-Augmented Generation)**: 카드 추천 기능은 ChromaDB에 사전 인덱싱된 카드 혜택 벡터를 GMS Embedding API로 검색하여 컨텍스트로 주입합니다.

---

## 🚀 주요 기능

### 1. 🎯 AI 예산 자동 분배 (`POST /api/v1/budget-recommend`)

온보딩 시 사용자의 통장(계좌) 각각에 카테고리와 예산 금액을 AI가 자동으로 배정합니니다.

**핵심 동작**
- `user_id`, `year_month`만 수신 → AI 서버가 DB 직접 조회
  - `poco_core.users` — 월급(총 예산)
  - `poco_core.main_categories` — 배정 가능한 카테고리 목록
  - `poco_core.accounts` — 사용자 통장 목록
  - `analytics.user_monthly_category_spending` — 전월 실 소비 패턴
- 주거래 통장(`is_primary=true`), 증권사 통장(`bank_name LIKE '%증권%'` 등)은 배정 대상에서 **자동 제외**
- AI가 전월 소비 비중을 참고하여 `account_count`개 카테고리에 총 예산 내에서 금액을 분배
- 각 추천 항목에 연결할 `account_id`도 함께 반환 → FE에서 계좌 자동 선택

**검증 로직 (LangGraph)**
```
generate_node → validate_node ──(통과)──▶ END
                      │
                  (실패 시, 최대 3회)
                      │
                      ▼
               feedback_node → generate_node
```
- 추천 카테고리 수 ≠ `account_count`이면 재생성
- 총 배정 금액 > `total_budget`이면 재생성

---

### 2. 📊 월간 소비 분석 리포트 (`POST /api/v1/monthly-report`)

한 달간의 소비 데이터를 심층 분석하여 금융 비서처럼 부드러운 어조로 피드백 리포트를 작성합니다.

**핵심 동작**
- Spring 백엔드에서 카테고리별 예산/실소비, 전월 대비 증감, 비정상 소비 신호 등을 JSON으로 수신
- AI가 **요약(summary)**, **인사이트(insights)**, **위험 경고(risks)**, **행동 제안(actions)** 4가지 섹션으로 구조화된 리포트 생성
- 계좌명·통장명·계좌별 금액 언급 금지 규칙 → **카테고리 소비 패턴 중심 인사이트** 생성

**Guardrails (프롬프트 제약)**
| 금지 행동 | 이유 |
|---|---|
| 합계·비율 등 사칙연산 | 오류 방지 (계산은 백엔드가 담당) |
| 입력 데이터 외 수치 창작 | 허위 인사이트 방지 |
| 계좌명·통장명 직접 언급 | UX상 불필요한 정보 노출 방지 |
| 극단적·단정적 표현 | 금융 불안감 조성 방지 |

---

### 3. 💳 맞춤형 카드 추천 (`POST /api/v1/card-advise`)

사용자의 소비 패턴을 기반으로 가장 혜택이 높은 카드 1~3위를 추천합니다.

**핵심 동작**
1. **RAG 검색**: 사용자 소비 패턴 텍스트를 GMS Embedding API로 임베딩 → ChromaDB에서 유사도 높은 카드 혜택 문서 검색
2. **유사도 동점 처리**: 동일 유사도 카드가 여러 개인 경우 전부 컨텍스트에 포함
3. **AI 추천 생성**: 카드 혜택 컨텍스트 + 소비 패턴을 AI에 주입하여 적합도 순위와 추천 이유 생성
4. **혜택 매처**: `benefit_matcher.py`가 소비 카테고리와 카드 혜택 조건을 사전 매칭하여 컨텍스트 품질 향상

**RAG 파이프라인**
```
card_product_benefits.csv
    → rag_loader.py (문서 분할 · 임베딩)
    → ChromaDB (로컬 벡터 저장)
    → card_retriever.py (유사도 검색)
    → CardAdvisorAgent (LLM에 컨텍스트 주입)
```

---

## 🛠 기술 스택

| 분류 | 기술 | 버전/상세 |
|---|---|---|
| **Web Framework** | FastAPI | 비동기 처리, Swagger 자동 생성 |
| **ASGI 서버** | Uvicorn | `asyncpg` 기반 완전 비동기 |
| **AI Orchestration** | LangGraph | State Machine 기반 Agent 흐름 제어 |
| **LLM Framework** | LangChain | 프롬프트 관리, LLM 추상화 |
| **LLM** | SSAFY GMS API | OpenAI API 호환 (o4 계열) |
| **Embedding** | GMS Embedding API | 카드 혜택 문서 벡터화 |
| **Vector Store** | ChromaDB | 로컬 파일 기반 RAG 인덱스 |
| **Database** | PostgreSQL (AWS RDS) | `poco_core`, `analytics` 스키마 |
| **DB Client** | SQLAlchemy + asyncpg | 완전 비동기 ORM |
| **Data Validation** | Pydantic v2 | 요청/응답 스키마 검증 |
| **테스트** | Pytest, HTTPX | 비동기 API 단위 테스트 |

---

## 📁 프로젝트 구조

```
AI/
├── app/
│   ├── agent/                        # LangGraph 기반 AI 에이전트
│   │   ├── budget_recommend_agent.py  # 예산 분배 Agent (생성→검증→재시도)
│   │   ├── budget_recommend_prompt.py # 예산 분배 시스템 프롬프트
│   │   ├── budget_recommend_state.py  # 예산 분배 LangGraph State 정의
│   │   ├── card_advisor_agent.py      # 카드 추천 Agent (RAG + LLM)
│   │   ├── monthly_report_agent.py    # 월간 리포트 Agent
│   │   ├── monthly_report_prompt.py   # 월간 리포트 시스템 프롬프트
│   │   └── system_prompt.py           # 공통 시스템 프롬프트
│   ├── services/                      # 비즈니스 로직 · 외부 연동
│   │   ├── budget_repository.py       # 예산 분배용 DB 직접 조회
│   │   ├── card_retriever.py          # ChromaDB RAG 검색
│   │   ├── card_ranker.py             # 카드 유사도 순위 결정
│   │   ├── benefit_matcher.py         # 카드 혜택 사전 매칭
│   │   ├── gms_embedding.py           # GMS Embedding API 클라이언트
│   │   └── rag_loader.py              # ChromaDB 인덱스 빌드 스크립트
│   ├── models/                        # Pydantic 요청/응답 스키마
│   ├── db/                            # DB 세션 팩토리 (asyncpg)
│   ├── data/                          # 카드 상품 CSV 데이터
│   ├── chroma_db/                     # ChromaDB 벡터 인덱스 (로컬)
│   ├── budget_recommend_routes.py     # /api/v1/budget-recommend 라우터
│   ├── monthly_report_routes.py       # /api/v1/monthly-report 라우터
│   ├── routes.py                      # /api/v1/card-advise 라우터
│   └── main.py                        # FastAPI 앱 진입점
└── requirements.txt
```

---

## ⚙️ 환경 변수 (`.env`)

```ini
# GMS (OpenAI 호환) API Key
GMS_KEY=your_gms_api_key_here

# PostgreSQL DB 연결
DB_HOST=poco-db.cvwg0wao6y1g.ap-northeast-2.rds.amazonaws.com
DB_PORT=5432
DB_NAME=poco
DB_USER=postgres
DB_PASSWORD=your_password_here
```

---

## 🚦 실행 방법

**패키지 설치**
```bash
pip install -r requirements.txt
```

**카드 추천 RAG 인덱스 초기화** (최초 1회)
```bash
cd AI
python -m app.services.rag_loader
```

**로컬 개발 서버**
```bash
uvicorn app.main:app --reload
# Swagger UI: http://localhost:8000/docs
```

**운영 서버 (백그라운드)**
```bash
nohup uvicorn app.main:app --host 0.0.0.0 --port 8000 > app/services/nohup.out 2>&1 &
```

**단위 테스트**
```bash
python -m pytest tests/ -v -s
```
