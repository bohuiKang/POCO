⚙️ Data Engineering — 실시간 주가 파이프라인
----------------------------------

### 역할 개요

KIS Open API로부터 실시간 주가 데이터를 수집하고, 기술적 지표(MA, RSI)를 계산하여 프론트엔드에 스트리밍하는 end-to-end 데이터 파이프라인을 구축했습니다.

* * *

### 🔄 데이터 흐름

    KIS Open API (WebSocket)
        → poco-invest-java (Kafka Producer)
        → Apache Kafka [stock-price-stream, 파티션 3]
        → poco-invest-python (Kafka Consumer)
        → pandas (OHLC 분봉 + MA5/20/60 + RSI 계산)
        → Redis (저장 + Pub/Sub 브로드캐스트)
        → Frontend WebSocket (실시간 캔들차트 렌더링)
    

*   **Ingestion:** `poco-invest-java`가 KIS API로부터 WebSocket 시세를 수신하여 **Apache Kafka**(`stock-price-stream`)로 발행.
*   **Processing:** `poco-invest-python`에서 Kafka 컨슈머가 데이터를 읽어 **Pandas**를 통해 실시간 OHLC(시고저종) 분봉 생성 및 **MA(이동평균), RSI 지표** 계산.
*   **Serving:** 계산된 지표를 **Redis**에 캐싱함과 동시에 **Redis Pub/Sub**을 통해 프론트엔드 WebSocket으로 즉시 브로드캐스트.

* * *

### 🛠️ 기술 스택 및 선택 이유

| 기술 | 선택 이유 |
| --- | --- |
| **Apache Kafka** | 실시간 주가 스트리밍 처리 + 서비스 간 디커플링. Dead Letter Topic으로 장애 시 데이터 유실 Zero 설계 |
| **Python FastAPI** | 비동기 WebSocket 서버 구현에 최적화. pandas 연동이 자연스러움 |
| **pandas** | MA(이동평균), RSI 등 시계열 지표 계산을 rolling window로 고속 처리 |
| **Redis** | 지표 캐시 저장 + Pub/Sub 브로드캐스트를 단일 인스턴스로 처리해 인프라 비용 최소화 |

* * *

### 📌 주요 구현 내용

*   **분봉(OHLC) 자동 생성**: 1분 단위로 캔들 확정 및 신규 시작 처리
*   **기술적 지표 계산**: MA5 / MA20 / MA60 이동평균, RSI(14) 실시간 산출
*   **장애 대응**: Kafka Consumer 5초 자동 재시작으로 시세 수신 안정성 확보
*   **저지연 전송**: Redis Pub/Sub → WebSocket으로 10ms 단위 지표 push