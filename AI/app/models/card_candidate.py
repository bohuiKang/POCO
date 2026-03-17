from pydantic import BaseModel, Field
from typing import List, Optional

class CardCandidate(BaseModel):
    card_id: str = Field(..., description="카드 고유 식별자")
    card_name: str = Field(..., description="카드 이름")
    benefit_categories: List[str] = Field(..., description="혜택이 적용되는 주요 소비 카테고리 목록")
    expected_benefit: int = Field(..., description="월 예상 혜택 금액(할인/적립 등)")
    monthly_limit: int = Field(..., description="월 혜택 통합 한도")
    min_spending_requirement: int = Field(..., description="전월 실적 조건 금액")
    annual_fee: int = Field(..., description="연회비")
    notes: Optional[str] = Field(None, description="기타 혜택 내용 및 조건 (특이사항)")
