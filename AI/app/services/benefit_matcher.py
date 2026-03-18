from typing import Dict, Any
from app.models.spending_profile import SpendingProfile
from app.models.card_candidate import CardCandidate

def match_benefits(spending_profile: SpendingProfile, card: CardCandidate) -> Dict[str, Any]:
    """
    소비 카테고리와 카드 혜택 카테고리를 비교하여 매칭 정보를 반환합니다.
    """
    matched_categories = []
    covered_spending = 0
    
    for category, amount in spending_profile.categories.items():
        if category in card.benefit_categories:
            matched_categories.append(category)
            covered_spending += amount
            
    coverage_ratio = 0.0
    if spending_profile.total_spending > 0:
        coverage_ratio = covered_spending / spending_profile.total_spending
        
    return {
        "matched_categories": matched_categories,
        "covered_spending": covered_spending,
        "coverage_ratio": coverage_ratio
    }
