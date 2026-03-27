from pydantic import BaseModel
from typing import Optional


class BurndownRequest(BaseModel):
    user_id: int
    year_month: str  # YYYYMM


class CategoryBurndown(BaseModel):
    category_id: int
    category_name: str
    target_amount: int
    spent_amount: int
    daily_avg_weighted: float       # 가중 일평균 소비 (최근 7일 2배 가중)
    exhaustion_days_left: Optional[int]  # None → 안전 (예산 초과 없음)
    risk_level: str                 # SAFE / WARNING / DANGER
    risk_comment: Optional[str]     # hover 멘트 (DANGER/WARNING만)


class BurndownResponse(BaseModel):
    user_id: int
    year_month: str
    today: str           # YYYY-MM-DD
    days_elapsed: int
    days_remaining: int
    categories: list[CategoryBurndown]
