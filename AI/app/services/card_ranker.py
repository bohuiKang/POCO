from typing import List, Dict, Any
from app.models.spending_profile import SpendingProfile
from app.models.card_candidate import CardCandidate
from app.services.benefit_matcher import match_benefits

def evaluate_card(spending: SpendingProfile, card: CardCandidate) -> Dict[str, Any]:
    """
    단일 카드에 대해 전월 실적 조건 충족 여부 및 최종 적용 혜택을 평가합니다.
    (AI Agent는 이 결과를 기반으로 이유를 설명합니다. 직접 계산하지 않고 입력값을 조합/평가합니다.)
    """
    # 1. 전월 실적 조건 확인
    meets_requirement = spending.total_spending >= card.min_spending_requirement
    
    # 2. 적용 가능한 혜택 (실적 미달이면 0, 아니면 최소값(예상혜택, 월한도))
    if not meets_requirement:
        actual_benefit = 0
    else:
        actual_benefit = min(card.expected_benefit, card.monthly_limit)
        
    # 3. 커버리지 정보
    match_result = match_benefits(spending, card)
    
    return {
        "card_id": card.card_id,
        "card_name": card.card_name,
        "meets_requirement": meets_requirement,
        "actual_benefit": actual_benefit,
        "expected_benefit": card.expected_benefit,
        "monthly_limit": card.monthly_limit,
        "match_result": match_result,
        "notes": card.notes
    }

def rank_cards(spending: SpendingProfile, cards: List[CardCandidate]) -> List[Dict[str, Any]]:
    """
    여러 카드를 평가하고 가장 유리한(실질 혜택이 큰) 순서로 정렬하여 반환합니다.
    """
    evaluations = [evaluate_card(spending, card) for card in cards]
    # 실제 적용 가능한 혜택(actual_benefit) 기준으로 내림차순 정렬
    evaluations.sort(key=lambda x: x["actual_benefit"], reverse=True)
    return evaluations
