# test_config.py

'''
env파일의 
KAFKA_BOOTSTRAP_SERVERS=localhost:9092
로 바꿔서 진행 부탁드립니다!
'''

from dotenv import load_dotenv
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '.env'))

# 환경변수 확인
print(os.getenv('KAFKA_BOOTSTRAP_SERVERS'))
# Kafka 연결 테스트
from config.kafka_config import get_producer, TOPIC_STOCK_PRICE_STREAM

producer = get_producer()
producer.send(TOPIC_STOCK_PRICE_STREAM, {
    "stockCode": "005930",
    "price": 75000
})
producer.flush()
print("Kafka 발행 성공!")

# Redis 연결 테스트
from config.redis_config import get_redis_client, RedisKeys

redis = get_redis_client()

# 저장
redis.set(RedisKeys.price("005930"), 75000)
result = redis.get(RedisKeys.price("005930"))
print(f"Redis 저장/조회 성공: {result}")

# 삭제
redis.delete(RedisKeys.price("005930"))
result = redis.get(RedisKeys.price("005930"))
print(f"Redis 삭제 성공: {result}")  # None 뜨면 삭제 완료