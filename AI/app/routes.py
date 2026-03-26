from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import ValidationError
from typing import Dict, Any, List

from app.models.spending_profile import SpendingProfile
from app.models.card_candidate import CardCandidate
from app.models.simulation_result import SimulationResponse
from app.agent.card_advisor_agent import app_agent
from app.utils.validators import validate_simulation_request

router = APIRouter(prefix="/api/v1", tags=["Simulation"])

@router.post("/simulate", response_model=SimulationResponse)
def simulate_card_benefits(payload: Dict[str, Any]):
    """
    사용자의 소비 패턴과 카드 후보 목록을 바탕으로, AI 기반 카드 추천 시뮬레이션 결과를 반환합니다.
    """
    try:
        # 데이터 기본 형식 검증
        validate_simulation_request(payload)
        
        spending_data = payload["spending_profile"]
        cards_data = payload["card_candidates"]
        
        # Pydantic 파싱 (형식 에러시 422 또는 400 반환됨)
        spending_profile = SpendingProfile(**spending_data)
        card_candidates = [CardCandidate(**c) for c in cards_data]
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=422, detail=e.errors())

    # LangGraph StateGraph 실행
    initial_state = {
        "spending_profile": spending_profile.model_dump(),
        "card_candidates": [c.model_dump() for c in card_candidates],
        "ranked_cards": [],
        "cautions_map": {},
        "retrieved_context": "",
        "raw_response": "",
        "parsed_json": {},
        "error": "",
        "retry_count": 0
    }
    
    # 에이전트 호출 (동기 방식이지만 FastAPI 워커 안에서 돈다고 가정; 
    # 비동기로 하려면 Runnable.ainvoke 사용 필요하지만 여기서는 예시로 invoke)
    result = app_agent.invoke(initial_state)
    
    if result.get("error"):
        raise HTTPException(status_code=500, detail=f"AI Agent 응답 생성 실패: {result['error']}")
        
    response_json = result.get("parsed_json")
    if not response_json:
        raise HTTPException(status_code=500, detail="AI Agent가 유효한 JSON 데이터를 반환하지 않았습니다.")
    
    try:
        return SimulationResponse(**response_json)
    except ValidationError as e:
        # 재생성된 JSON이 Pydantic 스키마와 다를 때
        raise HTTPException(status_code=500, detail=f"생성된 응답 스키마 오류: {e.errors()}")
