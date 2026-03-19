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

# 테스트할 종목 목록
STOCKS = [
    {"code": "005930", "name": "삼성전자", "base_price": 75000},
    {"code": "000660", "name": "SK하이닉스", "base_price": 185000},
    {"code": "035720", "name": "카카오", "base_price": 45000},
]


def generate_ticks(stock_code: str, stock_name: str, base_price: int) -> list:
    """
    종목별 60개 더미 틱 데이터 생성
    """
    ticks = []
    for i in range(60):
        minute = i // 6
        second = (i % 6) * 10
        price = base_price + random.randint(-1000, 1000)
        ticks.append({
            "stockCode": stock_code,
            "stockName": stock_name,
            "currentPrice": price,
            "timestamp": f"2026-03-18T10:{minute:02d}:{second:02d}"
        })
    return ticks


def test_multi_stock_publish():
    """
    여러 종목 동시 발행 테스트
    """
    print("=== 여러 종목 Kafka 발행 테스트 ===")

    # 종목별 틱 데이터 생성
    all_ticks = []
    for stock in STOCKS:
        ticks = generate_ticks(stock["code"], stock["name"], stock["base_price"])
        all_ticks.extend(ticks)
        print(f"종목 {stock['name']} ({stock['code']}) - {len(ticks)}개 생성")

    # 섞어서 발행 (실제 환경처럼 여러 종목이 섞여서 들어오게)
    random.shuffle(all_ticks)

    print(f"\n총 {len(all_ticks)}개 메시지 발행 시작...")
    for tick in all_ticks:
        producer.send(TOPIC_STOCK_PRICE_STREAM, tick)
        time.sleep(0.05)

    producer.flush()
    print("발행 완료\n")


def test_multi_stock_result():
    """
    종목별 MA/RSI 결과 확인
    """
    print("=== 종목별 Redis 결과 확인 ===")

    for stock in STOCKS:
        stock_code = stock["code"]
        indicators = get_indicators(stock_code)

        print(f"\n종목: {stock['name']} ({stock_code})")
        print(f"  MA5:  {indicators['MA5']}")
        print(f"  MA20: {indicators['MA20']}")
        print(f"  MA60: {indicators['MA60']}")
        print(f"  RSI:  {indicators['RSI']}")

        # 종목별로 다른 값인지 확인
        if indicators['MA5'] and indicators['RSI']:
            print(f"  → 계산 성공 ✅")
        else:
            print(f"  → 데이터 부족 ⚠️")


def test_cleanup():
    """
    테스트 데이터 정리
    """
    print("\n=== 테스트 데이터 정리 ===")

    for stock in STOCKS:
        stock_code = stock["code"]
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

        print(f"{stock['name']} ({stock_code}) 데이터 정리 완료")

    print("전체 정리 완료")


if __name__ == "__main__":
    # 1. 여러 종목 발행
    test_multi_stock_publish()

    # 2. Consumer 처리 대기
    print("Consumer 처리 대기 중 (15초)...")
    time.sleep(15)

    # 3. 종목별 결과 확인
    test_multi_stock_result()

    # 4. 정리
    test_cleanup()