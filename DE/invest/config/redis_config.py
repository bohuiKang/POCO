import os
import redis

# Upstash Redis 연결 설정
REDIS_HOST = os.getenv('REDIS_HOST')
REDIS_PORT = int(os.getenv('REDIS_PORT', 6379))
REDIS_PASSWORD = os.getenv('REDIS_PASSWORD')


def get_redis_client() -> redis.Redis:
    """
    Redis 클라이언트 생성
    Upstash Redis 사용 (SSL 필요)
    """
    return redis.Redis(
        host=REDIS_HOST,
        port=REDIS_PORT,
        password=REDIS_PASSWORD,
        ssl=True,                # Upstash는 SSL 필수
        decode_responses=True    # 문자열로 자동 변환
    )


# Redis 키 prefix 정의
# 충돌 방지를 위해 prefix로 구분
class RedisKeys:
    # 현재가: price:종목코드
    PRICE = 'price:{}'

    # 5일 이동평균선: MA5:종목코드
    MA5 = 'MA5:{}'

    # 20일 이동평균선: MA20:종목코드
    MA20 = 'MA20:{}'

    # 60일 이동평균선: MA60:종목코드
    MA60 = 'MA60:{}'

    # RSI: RSI:종목코드
    RSI = 'RSI:{}'

    @staticmethod
    def price(stock_code: str) -> str:
        return RedisKeys.PRICE.format(stock_code)

    @staticmethod
    def ma5(stock_code: str) -> str:
        return RedisKeys.MA5.format(stock_code)

    @staticmethod
    def ma20(stock_code: str) -> str:
        return RedisKeys.MA20.format(stock_code)

    @staticmethod
    def ma60(stock_code: str) -> str:
        return RedisKeys.MA60.format(stock_code)

    @staticmethod
    def rsi(stock_code: str) -> str:
        return RedisKeys.RSI.format(stock_code)