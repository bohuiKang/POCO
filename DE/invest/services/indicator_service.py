import pandas as pd
from services.redis_service import (
    get_price_history,
    save_price_history,
    save_indicators,
    get_current_candle,
    save_current_candle,
    save_candle_history 
)


def calculate_moving_average(prices: list, window: int) -> float:
    """
    이동평균선 계산
    prices: 종가 리스트
    window: 기간 (5, 20, 60)
    """
    if len(prices) < window:
        return None

    series = pd.Series(prices)
    return round(series.rolling(window=window).mean().iloc[-1], 2)


def calculate_rsi(prices: list, period: int = 14) -> float:
    """
    RSI 계산 (Relative Strength Index)
    prices: 종가 리스트
    period: 기간 (기본 14)
    """
    if len(prices) < period + 1:
        return None

    series = pd.Series(prices)
    delta = series.diff()

    gain = delta.where(delta > 0, 0)
    loss = -delta.where(delta < 0, 0)

    avg_gain = gain.rolling(window=period).mean()
    avg_loss = loss.rolling(window=period).mean()

    rs = avg_gain / avg_loss
    rsi = 100 - (100 / (1 + rs))

    return round(rsi.iloc[-1], 2)


def update_current_candle(stock_code: str, current_price: float, timestamp: str) -> dict:
    """
    진행 중인 분봉 업데이트
    1분이 지나면 확정된 봉으로 저장하고 새 봉 시작
    """
    candle = get_current_candle(stock_code)
    current_minute = timestamp[:16]  # "2026-03-18T10:01"

    if candle is None or candle["minute"] != current_minute:
        # 새로운 분봉 시작
        if candle is not None:
            # 이전 봉 확정 → 히스토리에 추가
            prices = get_price_history(stock_code)
            prices.append(candle["closePrice"])

            # 최대 60개 유지 (60분치)
            if len(prices) > 390:   # 60 → 390 으로 변경
                prices = prices[-390:]

            save_price_history(stock_code, prices)
            save_candle_history(stock_code, candle)

        # 새 봉 초기화
        candle = {
            "minute": current_minute,
            "openPrice": current_price,
            "highPrice": current_price,
            "lowPrice": current_price,
            "closePrice": current_price
        }
    else:
        # 진행 중인 봉 업데이트
        candle["highPrice"] = max(candle["highPrice"], current_price)
        candle["lowPrice"] = min(candle["lowPrice"], current_price)
        candle["closePrice"] = current_price  # 현재가로 종가 업데이트

    save_current_candle(stock_code, candle)
    return candle


def calculate_indicators(stock_code: str, stock_name: str, current_price: float, timestamp: str) -> dict:
    """
    MA/RSI 계산 메인 함수
    진행 중인 분봉에 현재가를 즉시 반영해서 계산
    """
    # 진행 중인 분봉 업데이트
    current_candle = update_current_candle(stock_code, current_price, timestamp)

    # 확정된 히스토리 + 진행 중인 봉의 현재 종가
    prices = get_price_history(stock_code)
    prices_with_current = prices + [current_candle["closePrice"]]

    # 지표 계산
    indicators = {
        "MA5": calculate_moving_average(prices_with_current, 5),
        "MA20": calculate_moving_average(prices_with_current, 20),
        "MA60": calculate_moving_average(prices_with_current, 60),
        "RSI": calculate_rsi(prices_with_current)
    }

    # None 제거
    result = {k: v for k, v in indicators.items() if v is not None}

    # Redis 저장
    # save_indicators(stock_code, result)
    result["stockName"] = stock_name  # 추가
    print(f"[DEBUG] save_indicators 시작: {stock_code}")
    save_indicators(stock_code, result, current_price, current_candle) 
    print(f"[DEBUG] save_indicators 완료: {stock_code}")
    return result