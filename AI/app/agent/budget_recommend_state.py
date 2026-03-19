from typing import TypedDict, Dict, Any

class BudgetRecommendState(TypedDict):
    """LangGraph의 예산 추천 워크플로우 상태 관리용 타입"""
    feature_json: Dict[str, Any]
    raw_response: str
    parsed_json: Dict[str, Any]
    error: str
    retry_count: int
