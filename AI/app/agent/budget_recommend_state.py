from typing import TypedDict, Any, Dict


class BudgetRecommendState(TypedDict):
    """LangGraph StateGraph용 상태 정의"""
    feature_json: Dict[str, Any]   # Spring에서 받은 입력 데이터
    raw_response: str               # LLM 원본 응답
    parsed_json: Dict[str, Any]     # 파싱된 JSON 결과
    error: str                      # 파싱 에러 메시지
    retry_count: int                # 재시도 횟수
