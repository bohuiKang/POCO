import json
from config.redis_config import get_redis_client, RedisKeys

redis = get_redis_client()

PRICE_HISTORY_TTL = 60 * 60 * 2
CURRENT_CANDLE_TTL = 60 * 2




def save_indicators(stock_code: str, indicators: dict, current_price: float = None, current_candle: dict = None):
    """
    계산된 MA/RSI 지표 Redis 저장
    저장 완료 후 Pub/Sub으로 WebSocket에 푸시
    """
    if "MA5" in indicators:
        redis.set(RedisKeys.ma5(stock_code), indicators["MA5"])
    if "MA20" in indicators:
        redis.set(RedisKeys.ma20(stock_code), indicators["MA20"])
    if "MA60" in indicators:
        redis.set(RedisKeys.ma60(stock_code), indicators["MA60"])
    if "RSI" in indicators:
        redis.set(RedisKeys.rsi(stock_code), indicators["RSI"])


    # WebSocket 페이로드 구성
    payload = {**indicators}
    if current_price is not None:
        payload["currentPrice"] = current_price
    if current_candle is not None:
        payload["candle"] = {
            "open":   current_candle["openPrice"],
            "high":   current_candle["highPrice"],
            "low":    current_candle["lowPrice"],
            "close":  current_candle["closePrice"],
            "minute": current_candle["minute"]
        }

    # WebSocket으로 실시간 푸시
    redis.publish(
        f"channel:{stock_code}",
        json.dumps(payload)
    )


def get_indicators(stock_code: str) -> dict:
    """
    Redis에서 MA/RSI 지표 조회
    """
    return {
        "MA5":  redis.get(RedisKeys.ma5(stock_code)),
        "MA20": redis.get(RedisKeys.ma20(stock_code)),
        "MA60": redis.get(RedisKeys.ma60(stock_code)),
        "RSI":  redis.get(RedisKeys.rsi(stock_code))
    }


def save_price_history(stock_code: str, prices: list):
    """
    확정된 분봉 종가 히스토리 저장
    """
    key = f"history:{stock_code}"
    redis.set(key, json.dumps(prices), ex=PRICE_HISTORY_TTL)


def get_price_history(stock_code: str) -> list:
    """
    확정된 분봉 종가 히스토리 조회
    """
    key = f"history:{stock_code}"
    data = redis.get(key)
    if data is None:
        return []
    return json.loads(data)


def save_current_candle(stock_code: str, candle: dict):
    """
    진행 중인 분봉 데이터 저장
    """
    key = f"candle:{stock_code}"
    redis.set(key, json.dumps(candle), ex=CURRENT_CANDLE_TTL)


def get_current_candle(stock_code: str) -> dict:
    """
    진행 중인 분봉 데이터 조회
    """
    key = f"candle:{stock_code}"
    data = redis.get(key)
    if data is None:
        return None
    return json.loads(data)