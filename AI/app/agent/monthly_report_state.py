from typing import TypedDict, Dict, Any

class MonthlyReportState(TypedDict):
    # Input
    feature_json: Dict[str, Any]
    
    # Output
    raw_response: str
    parsed_json: Dict[str, Any]
    error: str
    retry_count: int
