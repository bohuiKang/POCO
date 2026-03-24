import sys
import os
import traceback 
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()

from config.kafka_config import BOOTSTRAP_SERVERS, get_producer, TOPIC_DEAD_LETTER, TOPIC_STOCK_PRICE_STREAM
from kafka import KafkaConsumer # 추가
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
    indicators = calculate_indicators(stock_code, parsed.get("stockName", ""), current_price, timestamp)

    print(f"[indicator_consumer] 지표 업데이트: {stock_code} - {indicators}")

def main():
    print(f"[indicator_consumer] 시작 - topic: {TOPIC_STOCK_PRICE_STREAM}, group: {GROUP_ID}")
    producer = get_producer()

    while True:
        try:
            # get_consumer 대신 직접 생성 (JSON 에러 내성 강화)
            consumer = KafkaConsumer(
                TOPIC_STOCK_PRICE_STREAM,
                bootstrap_servers=BOOTSTRAP_SERVERS,
                group_id=GROUP_ID,
                auto_offset_reset='earliest',
                enable_auto_commit=True,
                api_version=(2, 0, 2),
                value_deserializer=None # 여기서 None으로 설정
            )
            print("[indicator_consumer] Consumer 직접 연결 성공")
            
            for message in consumer:
                try:
                    raw_value = message.value
                    if not raw_value:
                        continue
                    
                    # 수동 파싱 (에러 발생 시 루프를 깨지 않음)
                    import json
                    try:
                        data = json.loads(raw_value.decode('utf-8'))
                    except Exception as json_err:
                        print(f"[indicator_consumer] JSON 파싱 실패 (건너뜀): {json_err} - 데이터: {raw_value}")
                        continue

                    process_message(data)
                except Exception as e:
                    print(f"[indicator_consumer] 메시지 처리 에러: {e}")
                    producer.send(TOPIC_DEAD_LETTER, {
                        "originalTopic": TOPIC_STOCK_PRICE_STREAM,
                        "failedMessage": str(message.value) if message else "None",
                        "failReason": str(e)
                    })
        except Exception as e:
            print(f"[indicator_consumer] Consumer 연결/구독 실패 또는 예기치 못한 에러: {e}")
            print(traceback.format_exc())
            import time
            time.sleep(5)  # 5초 후 재시도


if __name__ == "__main__":
    main()