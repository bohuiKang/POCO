import os
from kafka import KafkaConsumer, KafkaProducer
import json

# 1. Kafka 브로커(서버) 주소 설정
# 환경 변수에서 값을 가져오되, 없으면 'kafka:29092'(도커 내부망용)를 기본값으로 사용합니다.
# 로컬 테스트 시에는 'localhost:9092'로 환경 변수를 설정하면 코드 수정 없이 동작합니다.
BOOTSTRAP_SERVERS = os.getenv('KAFKA_BOOTSTRAP_SERVERS', 'kafka:29092')

# 2. 시스템에서 사용할 토픽(Topic) 이름 정의 (상수로 관리하여 오타 방지)
TOPIC_STOCK_PRICE_STREAM = 'stock-price-stream'  # 외부 시세 데이터(KIS 등)가 들어오는 통로
TOPIC_ORDER_EVENTS = 'order-events'              # 매수/매도 주문 등 트랜잭션 이벤트 발생 시 사용
TOPIC_DEAD_LETTER = 'dead-letter-topic'          # 처리 중 에러가 발생한 '문제적 메시지'를 격리하는 보관함 (장애 대응용)


def get_consumer(topic: str, group_id: str) -> KafkaConsumer:
    """
    Kafka에서 메시지를 읽어오는 Consumer를 생성하는 팩토리 함수입니다.
    
    :param topic: 구독할 토픽 이름
    :param group_id: 컨슈머 그룹 ID (같은 그룹 내 컨슈머들은 메시지를 나누어 처리하여 성능을 확장함)
    """
    return KafkaConsumer(
        topic,
        bootstrap_servers=BOOTSTRAP_SERVERS,
        group_id=group_id,
        
        # 'earliest': 컨슈머가 처음 떴을 때, 이전에 처리 못한 과거 데이터부터 모두 읽어옴 (데이터 유실 방지)
        auto_offset_reset='earliest',
        
        # 메시지를 읽었다는 표시(Offset Commit)를 자동으로 수행함
        enable_auto_commit=True,
        
        # Kafka의 byte 데이터를 Python의 dict(JSON) 형태로 자동 변환(역직렬화)
        value_deserializer=lambda x: json.loads(x.decode('utf-8'))
    )


def get_producer() -> KafkaProducer:
    """
    Kafka로 메시지를 발행하는 Producer를 생성하는 팩토리 함수입니다.
    """
    return KafkaProducer(
        bootstrap_servers=BOOTSTRAP_SERVERS,
        
        # Python의 dict 객체를 전송 가능한 byte(JSON) 형태인 직렬화(Serialization)하여 전송
        value_serializer=lambda x: json.dumps(x).encode('utf-8')
    )