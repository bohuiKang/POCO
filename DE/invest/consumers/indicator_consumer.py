import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()

from config.kafka_config import get_consumer, get_producer, TOPIC_DEAD_LETTER, TOPIC_STOCK_PRICE_STREAM
from services.indicator_service import calculate_indicators

# Consumer Group ID
GROUP_ID = 'indicator-group'


def parse_message(message: dict) -> dict:
    """
    메시지 파싱
    KIS API 형식 확정되면 여기만 수정
    """
    return {
        "stockCode": message["stockCode"],
        "stockName": message.get("stockName", ""),
        "currentPrice": message["currentPrice"],
        "timestamp": message["timestamp"]
    }


def process_message(message: dict):
    """
    메시지 처리 메인 로직
    1. 메시지 파싱
    2. 진행 중인 분봉에 현재가 반영
    3. MA/RSI 실시간 계산
    4. Redis 저장
    """
    print(f"[DEBUG] 받은 메시지: {message}")  
    parsed = parse_message(message)
    stock_code = parsed["stockCode"]
    current_price = parsed["currentPrice"]
    timestamp = parsed["timestamp"]

    print(f"[indicator_consumer] 수신: {stock_code} - {current_price}원 ({timestamp})")

    # MA/RSI 계산 (진행 중인 분봉에 현재가 즉시 반영)
    indicators = calculate_indicators(stock_code, current_price, timestamp)

    print(f"[indicator_consumer] 지표 업데이트: {stock_code} - {indicators}")


def main():
    consumer = get_consumer(TOPIC_STOCK_PRICE_STREAM, GROUP_ID)
    producer = get_producer()

    print(f"[indicator_consumer] 시작 - topic: {TOPIC_STOCK_PRICE_STREAM}, group: {GROUP_ID}")

    for message in consumer:
        try:
            if message.value is None:  # ← 추가
                continue
            process_message(message.value)
        except Exception as e:
            print(f"[indicator_consumer] 처리 실패: {e}")
            producer.send(TOPIC_DEAD_LETTER, {
                "originalTopic": TOPIC_STOCK_PRICE_STREAM,
                "failedMessage": str(message.value),
                "failReason": str(e)
            })


if __name__ == "__main__":
    main()