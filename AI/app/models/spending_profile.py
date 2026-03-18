from pydantic import BaseModel, Field
from typing import Dict

class SpendingProfile(BaseModel):
    user_id: str = Field(..., description="사용자 식별자")
    month: str = Field(..., description="소비 월 (예: 2025-02)")
    categories: Dict[str, int] = Field(..., description="카테고리별 소비 금액 딕셔너리")
    total_spending: int = Field(..., description="월 총 소비 금액")
