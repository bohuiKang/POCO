from typing import List
from app.models.spending_profile import SpendingProfile
from app.models.card_candidate import CardCandidate
from app.services.benefit_matcher import match_benefits

def generate_cautions(spending: SpendingProfile, card: CardCandidate) -> List[str]:
    """
    카드와 사용자의 소비 패턴을 분석해 주의사항 모음을 생성합니다.
    """
    cautions = []
    
    # 1. 전월 실적 부족 시
    if spending.total_spending < card.min_spending_requirement:
        diff = card.min_spending_requirement - spending.total_spending
        cautions.append(f"현재 월 총 소비액({spending.total_spending:,}원)이 전월 실적 조건({card.min_spending_requirement:,}원)에 {diff:,}원 미달하여 혜택을 받지 못할 위험이 있습니다.")
        
    # 2. 할인 한도 캡 (예상 혜택이 월 한도를 넘는 경우)
    if card.expected_benefit > card.monthly_limit:
        cautions.append(f"예상 혜택({card.expected_benefit:,}원)이 월 혜택 한도({card.monthly_limit:,}원)를 초과하여, 한도까지만 혜택이 적용됩니다.")
        
    # 3. 혜택 카테고리 편중 확인
    match_result = match_benefits(spending, card)
    if match_result["coverage_ratio"] == 0:
        cautions.append("주요 소비 카테고리와 카드의 혜택 카테고리가 일치하지 않아 실제 체감 혜택이 매우 낮을 수 있습니다.")
    elif match_result["coverage_ratio"] < 0.3 and spending.total_spending >= card.min_spending_requirement:
        cautions.append("해당 카드의 혜택이 적용되는 범주가 고객의 전체 소비에서 차지하는 비중이 낮아(30% 미만), 다른 영역의 혜택 카드를 추가 고려해볼 수 있습니다.")
        
    # 4. 연회비가 혜택보다 큰 경우 (단순 월단위 비교라 주의)
    if card.annual_fee > (card.expected_benefit * 12):
        cautions.append("해당 카드의 연회비가 연간 예상 혜택보다 높아 보일 수 있으니 장기적인 효용을 확인하세요.")
        
    return cautions
