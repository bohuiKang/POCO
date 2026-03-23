from pydantic import BaseModel, Field
from typing import List, Optional

# --- Request Models ---

class TotalSummary(BaseModel):
    current_month_spend: int = Field(description="이번 달 총 지출액, 원")
    previous_month_spend: int = Field(description="지난 달 총 지출액, 원")
    mom_change_rate: float = Field(description="전월 대비 증감률, %")

class MainCategory(BaseModel):
    category_id: int
    category_name: str = Field(description="대분류명")
    spend_amount: int = Field(description="지출액")
    spend_ratio: float = Field(description="전체 지출 대비 비율, %")
    budget_usage_rate: Optional[float] = Field(None, description="예산 대비 사용률, %, 예산이 없으면 null")
    mom_change_rate: float = Field(description="전월 대비 증감률, %")

class TopSubCategory(BaseModel):
    main_category_id: int
    sub_category_name: str = Field(description="소분류명")
    spend_amount: int = Field(description="지출액")
    rank: int = Field(description="지출액 순위")

class AccountStatus(BaseModel):
    account_id: str
    account_name: str = Field(description="통장/카드명")
    spend_amount: int = Field(description="해당 통장 지출 총액")
    spend_ratio: float = Field(description="전체 지출 중 비율, %")

class MonthlyReportRequest(BaseModel):
    user_id: str
    report_year_month: str = Field(description="YYYY-MM 형태")
    total_summary: TotalSummary
    main_categories: List[MainCategory]
    top_sub_categories: List[TopSubCategory]
    account_status: List[AccountStatus]
    abnormal_signals: List[str] = Field(description="Spring에서 감지한 이상 신호 텍스트 리스트")


# --- Response Models ---

class MonthlyReportResponse(BaseModel):
    summary: str = Field(description="월간 소비를 한 문단으로 요약")
    insights: List[str] = Field(description="핵심 소비 패턴 설명 3~5개")
    risks: List[str] = Field(description="예산 초과나 소비 위험 포인트 1~3개")
    actions: List[str] = Field(description="다음 달에 실행할 수 있는 제안 2~3개")
    tone: str = Field(description="(Optional) 리포트의 말투 (예: 전문가, 친근한 등, e.g., FRIENDLY_EXPERT)")
