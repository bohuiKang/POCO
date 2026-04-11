from pydantic import BaseModel, Field
from typing import List, Optional


# --- 공통 서브 모델 ---

class CategoryBudget(BaseModel):
    """현재 설정된 카테고리별 예산 (poco_core.budgets 기반)"""
    main_category_id: int = Field(description="대분류 ID")
    category_name: str = Field(description="대분류명 (poco_core.main_categories)")
    target_amount: int = Field(description="현재 설정된 예산액, 원")


class CategorySpending(BaseModel):
    """저번달 카테고리별 실제 카드 소비 (analytics.user_monthly_category_spending 기반)"""
    main_category_id: int = Field(description="대분류 ID")
    category_name: str = Field(description="대분류명")
    spent_amount: int = Field(description="저번달 실제 지출액, 원")
    transaction_count: int = Field(description="저번달 거래 건수")


class CategoryAccount(BaseModel):
    """카테고리 통장 현황 (poco_core.accounts + bank_ledger.accounts 기반)"""
    account_name: str = Field(description="통장명")
    balance: int = Field(description="현재 잔액, 원")
    linked_category_name: Optional[str] = Field(None, description="연결된 카테고리명")


# --- Request Model ---

class BudgetRecommendRequest(BaseModel):
    """
    Spring 백엔드가 직접 DB에서 계산하는 대신, AI 서버가 예산 추천에 필요한 파라미터만 넘겨받습니다.
    """
    user_id: int = Field(description="poco_core.users.user_id")
    year_month: str = Field(description="추천 대상 월 (YYYYMM 형식, 예: 202604)")


class RecommendedCategory(BaseModel):
    """AI가 추천한 카테고리별 예산"""
    main_category_id: int = Field(description="대분류 ID")
    category_name: str = Field(description="대분류명")
    recommended_amount: int = Field(description="추천 예산액, 원")
    account_id: Optional[int] = Field(None, description="연결할 계좌 ID (poco_core.accounts.account_id)")
