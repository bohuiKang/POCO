from pydantic import BaseModel, Field
from typing import List, Optional

class RecommendedCardInfo(BaseModel):
    card_id: str = Field(..., description="추천 카드 식별자")
    card_name: str = Field(..., description="추천 카드 이름")
    expected_benefit: int = Field(..., description="월 기본 예상 혜택 금액")
    monthly_limit: int = Field(..., description="적용되는 실제 혜택 한도")

class ComparisonCardInfo(BaseModel):
    card_id: str = Field(..., description="차선 후보 카드 식별자")
    card_name: str = Field(..., description="차선 후보 카드 이름")
    expected_benefit: int = Field(..., description="월 기본 예상 혜택 금액")
    notes: Optional[str] = Field(None, description="비교 포인트 (장/단점 요약)")

class SimulationResponse(BaseModel):
    summary: str = Field(..., description="전체 카드 추천 결과 요약 문장")
    recommended_card: RecommendedCardInfo = Field(..., description="최종 대표 추천 1순위 카드")
    reasons: List[str] = Field(..., description="이 카드를 추천하는 상세 이유 목록 (소비 패턴과 연계)")
    comparison: List[ComparisonCardInfo] = Field(..., description="차선 후보 1~2개 카드와의 비교 정보 목록")
    cautions: List[str] = Field(..., description="해당 카드 사용 시 유의사항이나 제약조건 (실적, 한도, 편중 등)")
    next_actions: List[str] = Field(..., description="사용자가 확인해야 할 다음 권장 행동")


