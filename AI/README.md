# POCO AI Server (FastAPI)

이 프로젝트는 POCO 서비스의 핵심 AI 기능을 담당하는 **FastAPI 기반의 AI 서버**입니다. LangChain과 LangGraph를 활용한 Agent architecture로 구현되어 있으며, LLM(OpenAI o4 호환 GMS API)을 사용하여 사용자의 금융 데이터를 분석하고 맞춤형 인사이트를 제공합니다.

---

## 🚀 주요 기능 (API Endpoints)

현재 구현된 3가지 핵심 AI 에이전트 기능은 다음과 같습니다.

### 1. 🎯 카테고리별 초기 예산 자동 분배 (`POST /api/v1/budget-recommend`)
사용자의 월급(총 예산)과 지난달 소비 내역을 분석하여, **이번 달 예산을 빈 카테고리에 알맞게 알아서 쪼개주는(초기 세팅) 기능**입니다.

- **작동 방식**:
  1. Spring 백엔드에서 `user_id`와 대상 월(`year_month`)만 전달받습니다.
  2. **직접 DB 쿼리**: FastAPI가 SQLAlchemy(`asyncpg`)를 통해 데이터베이스에 비동기로 직접 접속합니다.
  3. 사용자의 월급(`poco_core.users`), 사용 가능한 대분류 카테고리(`poco_core.main_categories`), 전월 실 소비내역(`analytics.user_monthly_category_spending`)을 취합합니다.
  4. AI Agent가 과거 소비 패턴의 비중을 계산하여, **총 예산 한도 내에서 모든 카테고리에 적절한 금액을 자동으로 분배**합니다.
- **특징**: 총액을 절대 넘지 않도록 하는 검증(Validation) 노드가 LangGraph 내부에 포함되어 있어 최대 3회 자동 재시도를 통해 신뢰성을 보장합니다.

### 2. 📊 월간 소비 분석 리포트 (`POST /api/v1/monthly-report`)
사용자의 한 달간의 결제 내역을 심층 분석하여, 이해하기 쉬운 **금융 피드백 리포트**를 작성해줍니다.

- **작동 방식**:
  1. 대상 월의 카테고리별 예산 대비 실제 소비 금액, 가장 많이 소비한 카테고리, 전월 대비 증감 등의 데이터를 JSON으로 입력받습니다.
  2. AI Agent가 이를 분석하여 잘한 점(칭찬), 부족한 점(경고), 그리고 다음 달을 위한 구체적이고 실천 가능한 액션 플랜을 생성합니다.
- **특징**: 단순히 숫자를 나열하는 것이 아니라 "금융 비서"처럼 부드럽고 설득력 있는 어조로 요약 리포트를 제공합니다.

### 3. 💳 맞춤형 카드 추천 (`POST /api/v1/card-advise`)
사용자의 주 소비처 패턴을 분석하여 **가장 혜택을 많이 받을 수 있는 신용/체크카드를 추천**합니다.

- **작동 방식**:
  1. 사용자가 주로 결제하는 업종, 월평균 카드 사용 금액 등을 입력받습니다.
  2. DB에 등록된 여러 카드 상품들의 혜택(할인/적립 조건 등)과 사용자의 소비 패턴을 매칭합니다.
  3. 왜 이 카드가 가장 적합한지에 대한 상세한 산출 근거와 함께 베스트 카드 1~3위를 추천합니다.

---

## 🛠 기술 스택

- **Web Framework**: FastAPI, Uvicorn (비동기 처리 최적화)
- **AI / LLM**: LangChain, LangGraph, OpenAI API (SSAFY GMS endpoint 연동)
- **Database**: PostgreSQL, SQLAlchemy (Async), asyncpg
- **Validation**: Pydantic v2
- **Testing**: Pytest, HTTPX

---

## ⚙️ 환경 변수 세팅 (`.env`)

서버 실행을 위해 루트 디렉토리에 `.env` 파일이 필요합니다. 아래 항목들이 설정되어야 합니다:

```ini
# GMS (OpenAI) API Key
GMS_KEY=your_gms_api_key_here

# PostgreSQL DB 연결 정보
DB_HOST=poco-db.cvwg0wao6y1g.ap-northeast-2.rds.amazonaws.com
DB_PORT=5432
DB_NAME=poco
DB_USER=postgres
DB_PASSWORD=your_password_here
```

---

## 🚦 실행 방법

**1. 패키지 설치**
```bash
pip install -r requirements.txt
```

**2. 로컬 서버 실행**
```bash
uvicorn app.main:app --reload
```
서버가 실행되면 `http://localhost:8000/docs` 에서 Swagger UI를 통해 모든 API를 직접 테스트해 볼 수 있습니다.

**3. 외부 서버 실행**
```
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**단위 테스트 실행**
```bash
python -m pytest tests/ -v -s
```

