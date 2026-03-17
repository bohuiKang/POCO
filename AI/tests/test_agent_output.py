import pytest
import json
from pydantic import ValidationError
from app.models.simulation_result import SimulationResponse

def test_simulation_response_parsing():
    """올바른 JSON 형태가 SimulationResponse 모델로 잘 파싱되는지 검증"""
    valid_json = {
        "summary": "추천 요약입니다.",
        "recommended_card": {
            "card_id": "c1",
            "card_name": "카드 A",
            "expected_benefit": 20000,
            "monthly_limit": 20000
        },
        "reasons": ["가장 혜택이 큽니다"],
        "comparison": [
            {
                "card_id": "c2",
                "card_name": "카드 B",
                "expected_benefit": 15000,
                "notes": "한도가 낮습니다"
            }
        ],
        "cautions": ["전월 실적에 유의하세요"],
        "next_actions": ["카드사 앱에서 신청히세요"]
    }
    
    # 예외 발생 없이 파싱되어야 함
    response = SimulationResponse(**valid_json)
    assert response.summary == "추천 요약입니다."
    assert response.recommended_card.card_name == "카드 A"
    assert len(response.comparison) == 1

def test_simulation_response_invalid():
    """필수 필드 누락 시 에러 발생 여부 검증"""
    invalid_json = {
        "summary": "추천 요약입니다."
        # recommended_card 등 필수 필드 누락
    }
    with pytest.raises(ValidationError):
        SimulationResponse(**invalid_json)
