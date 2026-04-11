"""
카드 DB 유효성 검증 유틸리티.
card_products.csv를 앱 시작 시 한 번 메모리에 캐싱하여
LLM이 반환한 카드 정보가 실제 DB 데이터와 일치하는지 검증합니다.
"""

import os
import csv
from threading import Lock
from typing import Dict, Optional

# CSV 파일 경로
_DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")
_CARD_PRODUCTS_FILE = os.path.join(_DATA_DIR, "card_products.csv")

# 캐시: { card_id(str) -> { card_name, annual_fee, status, ... } }
_card_cache: Dict[str, dict] = {}
_cache_lock = Lock()
_cache_loaded = False


def _load_card_cache() -> None:
    """CSV를 읽어 메모리 캐시에 적재합니다. 최초 1회만 실행됩니다."""
    global _card_cache, _cache_loaded
    with _cache_lock:
        if _cache_loaded:
            return
        try:
            with open(_CARD_PRODUCTS_FILE, newline="", encoding="utf-8-sig") as f:
                reader = csv.DictReader(f)
                for row in reader:
                    card_id = str(row["card_product_id"]).strip()
                    _card_cache[card_id] = {
                        "card_name": row.get("card_name", "").strip(),
                        "annual_fee": row.get("annual_fee", "").strip(),
                        "status": row.get("status", "").strip(),
                        "card_issuer_name": row.get("card_issuer_name", "").strip(),
                    }
            _cache_loaded = True
            print(f"[CardDBValidator] 카드 DB 캐시 로드 완료: {len(_card_cache)}개")
        except Exception as e:
            print(f"[CardDBValidator] ⚠️ CSV 로드 실패: {e}")


def get_card_info(card_id: str) -> Optional[dict]:
    """card_id로 카드 정보를 반환합니다. 없으면 None."""
    _load_card_cache()
    return _card_cache.get(str(card_id))


def validate_card_exists(card_id: str) -> str | None:
    """
    카드 ID가 DB에 존재하는지 검증합니다.
    문제가 없으면 None, 문제가 있으면 에러 메시지를 반환합니다.
    """
    _load_card_cache()
    card = _card_cache.get(str(card_id))
    if card is None:
        return f"카드 ID({card_id})가 DB에 존재하지 않음 — LLM 환각 의심"
    if card.get("status") != "ACTIVE":
        return f"카드 ID({card_id})의 상태가 ACTIVE가 아님: {card.get('status')}"
    return None


def validate_card_name(card_id: str, card_name: str) -> str | None:
    """
    LLM이 반환한 card_name이 실제 DB의 이름과 일치하는지 검증합니다.
    완전 일치가 아닌 포함(contains) 방식으로 비교하여 약간의 유연성을 허용합니다.
    문제가 없으면 None, 문제가 있으면 에러 메시지를 반환합니다.
    """
    _load_card_cache()
    card = _card_cache.get(str(card_id))
    if card is None:
        return None  # 존재 여부는 validate_card_exists에서 처리
    
    db_name = card.get("card_name", "")
    # 포함(contains) 방식 비교: LLM이 이름을 약간 다르게 쓰는 경우를 허용
    if card_name not in db_name and db_name not in card_name:
        return (
            f"카드 ID({card_id})의 이름 불일치 — "
            f"LLM 반환: '{card_name}', DB 실제 이름: '{db_name}'"
        )
    return None
