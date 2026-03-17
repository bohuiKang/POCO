from typing import Dict, Any

def validate_simulation_request(payload: Dict[str, Any]) -> None:
    """
    들어온 데이터가 비즈니스 룰에 맞는지(예: 소비 총합, 월 등) 검증합니다.
    (Pydantic 기본 검증 외에 추가적인 규칙이 필요한 경우 사용)
    """
    if "spending_profile" not in payload:
        raise ValueError("spending_profile 데이터가 누락되었습니다.")
    if "card_candidates" not in payload or not payload["card_candidates"]:
        raise ValueError("card_candidates 데이터가 1개 이상 필요합니다.")
