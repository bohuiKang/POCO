import asyncio
import threading
import json
import sys

from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from consumers.indicator_consumer import main as indicator_consumer_main
from services.redis_service import get_indicators
from config.redis_config import get_redis_client

sys.stdout.reconfigure(line_buffering=True) 


def run_consumer():
    """
    Kafka Consumer 백그라운드 스레드로 실행
    """
    indicator_consumer_main()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    서버 시작/종료 시 실행
    """
    consumer_thread = threading.Thread(
        target=run_consumer,
        daemon=True
    )
    consumer_thread.start()
    print("[main] Kafka Consumer 시작")

    yield

    print("[main] 서버 종료")


app = FastAPI(
    title="invest Python 서버",
    description="실시간 시세 분석 서버 (MA/RSI)",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/indicators/{stock_code}")
def get_stock_indicators(stock_code: str):
    """
    종목별 MA/RSI 현재값 조회 (REST)
    처음 화면 진입 시 초기값 조회용
    """
    indicators = get_indicators(stock_code)

    if all(v is None for v in indicators.values()):
        raise HTTPException(
            status_code=404,
            detail=f"{stock_code} 종목의 지표 데이터가 없습니다."
        )

    return {
        "stockCode": stock_code,
        "MA5": indicators["MA5"],
        "MA20": indicators["MA20"],
        "MA60": indicators["MA60"],
        "RSI": indicators["RSI"]
    }


@app.get("/price/{stock_code}")
def get_stock_price(stock_code: str):
    """
    종목 현재가 조회 (Java가 Redis에 저장한 값)
    """
    redis = get_redis_client()
    price = redis.get(f"price:{stock_code}")

    if price is None:
        raise HTTPException(
            status_code=404,
            detail=f"{stock_code} 종목의 현재가 데이터가 없습니다."
        )

    return {
        "stockCode": stock_code,
        "currentPrice": float(price)
    }


@app.websocket("/ws/indicators/{stock_code}")
async def websocket_indicators(websocket: WebSocket, stock_code: str):
    """
    종목별 MA/RSI 실시간 구독
    MA/RSI 업데이트될 때마다 프론트에 자동 푸시
    """
    await websocket.accept()
    print(f"[WebSocket] 연결: {stock_code}")

    redis = get_redis_client()
    pubsub = redis.pubsub()
    pubsub.subscribe(f"channel:{stock_code}")

    try:
        # 연결 시 현재 값 즉시 전송
        current = get_indicators(stock_code)
        if any(v is not None for v in current.values()):
            await websocket.send_text(json.dumps({
                "stockCode": stock_code,
                **current
            }))

        # 이후 업데이트될 때마다 푸시
        while True:
            message = pubsub.get_message()
            if message and message["type"] == "message":
                data = json.loads(message["data"])
                await websocket.send_text(json.dumps({
                    "stockCode": stock_code,
                    **data
                }))
            await asyncio.sleep(0.01)

    except WebSocketDisconnect:
        print(f"[WebSocket] 연결 종료: {stock_code}")
    finally:
        pubsub.unsubscribe()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)