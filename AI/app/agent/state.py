from typing import TypedDict, List, Dict, Any

class AgentState(TypedDict):
    # Input
    spending_profile: Dict[str, Any]
    card_candidates: List[Dict[str, Any]]
    
    # Analyzed context
    ranked_cards: List[Dict[str, Any]]
    cautions_map: Dict[str, List[str]]
    retrieved_context: str
    
    # Output
    raw_response: str
    parsed_json: Dict[str, Any]
    error: str
    retry_count: int
