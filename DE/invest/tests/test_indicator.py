import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '.env'))

from config.kafka_config import get_producer, TOPIC_STOCK_PRICE_STREAM
from config.redis_config import get_redis_client, RedisKeys
from services.redis_service import get_indicators
import time
import random

producer = get_producer()
redis = get_redis_client()

# 60개 더미 데이터 생성
# 분봉 구분을 위해 타임스탬프를 1분 단위로 나눔
dummy_ticks = []
base_price = 75000

for i in range(60):
    minute = i // 6           # 6개 틱 = 1분봉
    second = (i % 6) * 10    # 10초 간격
    price = base_price + random.randint(-500, 500)
    dummy_ticks.append({
        "stockCode": "005930",
        "stockName": "삼성전자",
        "currentPrice": price,
        "timestamp": f"2026-03-18T10:{minute:02d}:{second:02d}"
    })


def test_kafka_publish():
    """
    Kafka에 더미 시세 데이터 발행 테스트
    """
    print("=== Kafka 발행 테스트 ===")
    for tick in dummy_ticks:
        producer.send(TOPIC_STOCK_PRICE_STREAM, tick)
        print(f"발행: {tick['stockCode']} - {tick['currentPrice']}원 ({tick['timestamp']})")
        time.sleep(0.1)  # 0.1초 간격

    producer.flush()
    print(f"Kafka 발행 완료 (총 {len(dummy_ticks)}개)\n")


def test_redis_result():
    """
    Redis에 저장된 MA/RSI 결과 확인
    """
    print("=== Redis 결과 확인 ===")
    stock_code = "005930"

    indicators = get_indicators(stock_code)
    print(f"종목: {stock_code}")
    print(f"MA5:  {indicators['MA5']}")
    print(f"MA20: {indicators['MA20']}")
    print(f"MA60: {indicators['MA60']}")
    print(f"RSI:  {indicators['RSI']}")


def test_cleanup():
    """
    테스트 데이터 정리
    """
    print("\n=== 테스트 데이터 정리 ===")
    stock_code = "005930"

    keys = [
        RedisKeys.ma5(stock_code),
        RedisKeys.ma20(stock_code),
        RedisKeys.ma60(stock_code),
        RedisKeys.rsi(stock_code),
        f"history:{stock_code}",
        f"candle:{stock_code}"
    ]

    for key in keys:
        redis.delete(key)
        print(f"삭제: {key}")

    print("정리 완료")


if __name__ == "__main__":
    # 1. Kafka에 더미 데이터 발행
    test_kafka_publish()

    # 2. Consumer가 처리할 시간 대기
    print("Consumer 처리 대기 중 (10초)...")
    time.sleep(10)

    # 3. Redis 결과 확인
    test_redis_result()

    # 4. 테스트 데이터 정리
    test_cleanup()