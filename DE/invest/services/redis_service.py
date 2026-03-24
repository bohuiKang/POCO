import json
from config.redis_config import get_redis_client, RedisKeys

redis_client = get_redis_client()

PRICE_HISTORY_TTL  = 60 * 60 * 24  # 24시간
CURRENT_CANDLE_TTL = 60 * 60 * 24  # 24시간
CANDLE_HISTORY_TTL = 60 * 60 * 24  # 24시간


def save_indicators(stock_code: str, indicators: dict, current_price: float = None, current_candle: dict = None):
    # stockName 저장
    if "stockName" in indicators:
        redis_client.set(f"stock_name:{stock_code}", indicators["stockName"])
    
    # 지표 저장 (최신 1개)
    if "MA5" in indicators:
        redis_client.set(RedisKeys.ma5(stock_code), indicators["MA5"], ex=60*60*24)
    if "MA20" in indicators:
        redis_client.set(RedisKeys.ma20(stock_code), indicators["MA20"], ex=60*60*24)
    if "MA60" in indicators:
        redis_client.set(RedisKeys.ma60(stock_code), indicators["MA60"], ex=60*60*24)
    if "RSI" in indicators:
        redis_client.set(RedisKeys.rsi(stock_code), indicators["RSI"], ex=60*60*24)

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

    redis_client.publish(f"channel:{stock_code}", json.dumps(payload))


def get_indicators(stock_code: str) -> dict:
    return {
        "MA5":  redis_client.get(RedisKeys.ma5(stock_code)),
        "MA20": redis_client.get(RedisKeys.ma20(stock_code)),
        "MA60": redis_client.get(RedisKeys.ma60(stock_code)),
        "RSI":  redis_client.get(RedisKeys.rsi(stock_code))
    }


def save_price_history(stock_code: str, prices: list):
    key = f"history:{stock_code}"
    redis_client.set(key, json.dumps(prices), ex=PRICE_HISTORY_TTL)


def get_price_history(stock_code: str) -> list:
    key = f"history:{stock_code}"
    data = redis_client.get(key)
    return [] if data is None else json.loads(data)


def save_current_candle(stock_code: str, candle: dict):
    key = f"candle:{stock_code}"
    redis_client.set(key, json.dumps(candle), ex=CURRENT_CANDLE_TTL)


def get_current_candle(stock_code: str) -> dict:
    key = f"candle:{stock_code}"
    data = redis_client.get(key)
    return None if data is None else json.loads(data)


def save_candle_history(stock_code: str, candle: dict):
    key = f"candle_history:{stock_code}"
    data = redis_client.get(key)
    candles = json.loads(data) if data else []
    candles.append(candle)
    if len(candles) > 390:
        candles = candles[-390:]
    redis_client.set(key, json.dumps(candles), ex=CANDLE_HISTORY_TTL)


def get_stock_name(stock_code: str):
    name = redis_client.get(f"stock_name:{stock_code}")
    return name if name else None

def get_candle_history(stock_code: str) -> list:
    key = f"candle_history:{stock_code}"
    data = redis_client.get(key)
    return [] if data is None else json.loads(data)