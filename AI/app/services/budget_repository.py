from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from typing import Dict, Any


async def fetch_budget_recommend_features(session: AsyncSession, user_id: int, year_month: str) -> Dict[str, Any]:
    """
    사용자의 총 예산(total_budget), 분배할 전체 카테고리 리스트(available_categories),
    그리고 저번달 실제 소비내역(last_month_spending)을 DB에서 조회합니다.
    """
    # 1. 이전 달(YYYYMM) 계산
    year = int(year_month[:4])
    month = int(year_month[4:6])
    if month == 1:
        prev_year = year - 1
        prev_month = 12
    else:
        prev_year = year
        prev_month = month - 1
    prev_year_month = f"{prev_year:04d}{prev_month:02d}"

    # 2. total_budget (사용자 salary_amount)
    user_query = text("""
        SELECT salary_amount
        FROM poco_core.users
        WHERE user_id = :user_id
    """)
    user_result = await session.execute(user_query, {"user_id": user_id})
    user_row = user_result.fetchone()
    if not user_row:
        raise ValueError(f"해당 유저(user_id={user_id})를 찾을 수 없습니다.")
    total_budget = int(user_row[0] or 0)

    # 3. available_categories: 쪼갤 대상이 되는 카테고리 목록
    category_query = text("""
        SELECT main_category_id, category_name
        FROM poco_core.main_categories
    """)
    category_result = await session.execute(category_query)
    available_categories = []
    for row in category_result:
        available_categories.append({
            "main_category_id": row[0],
            "category_name": row[1]
        })

    # 4. last_month_spending: 저번달 실 소비
    spending_query = text("""
        SELECT s.main_category_id, mc.category_name, s.spent_amount, s.transaction_count
        FROM analytics.user_monthly_category_spending s
        JOIN poco_core.main_categories mc ON s.main_category_id = mc.main_category_id
        WHERE s.user_id = :user_id AND s.year_month = :prev_year_month
    """)
    spending_result = await session.execute(spending_query, {"user_id": user_id, "prev_year_month": prev_year_month})
    last_month_spending = []
    for row in spending_result:
        last_month_spending.append({
            "main_category_id": row[0],
            "category_name": row[1],
            "spent_amount": int(row[2] or 0),
            "transaction_count": int(row[3] or 0)
        })

    # 5. category_accounts: 주거래 통장 제외 Poco 계좌 목록 (카테고리 배정 대상)
    #    is_primary = true 인 계좌는 주거래 통장으로, 카테고리 배정 대상에서 제외
    accounts_query = text("""
        SELECT a.account_id, a.account_name, a.account_balance, mc.category_name, a.is_primary
        FROM poco_core.accounts a
        LEFT JOIN poco_core.main_categories mc ON a.main_category_id = mc.main_category_id
        WHERE a.user_id = :user_id
          AND a.status = 'ACTIVE'
          AND a.bank_name NOT LIKE '%증권%'
          AND a.bank_name NOT LIKE '%투자%'
          AND a.bank_name NOT LIKE '%자산운용%'
        ORDER BY a.is_primary ASC, a.account_id ASC
    """)
    accounts_result = await session.execute(accounts_query, {"user_id": user_id})
    category_accounts = []    # 카테고리 배정 대상 (주거래 제외)
    primary_accounts = []     # 주거래 통장 (참고용)
    for row in accounts_result:
        entry = {
            "account_id": row[0],
            "account_name": row[1],
            "balance": int(row[2] or 0),
            "linked_category_name": row[3]
        }
        if row[4]:   # is_primary = true → 주거래 통장
            primary_accounts.append(entry)
        else:
            category_accounts.append(entry)

    # 카테고리 배정 대상 계좌 수 (주거래 통장 제외)
    account_count = len(category_accounts)

    return {
        "user_id": str(user_id),
        "year_month": year_month,
        "total_budget": total_budget,
        "account_count": account_count,              # 카테고리 배정 대상 계좌 수 (주거래 제외)
        "available_categories": available_categories,
        "last_month_spending": last_month_spending,
        "category_accounts": category_accounts,      # 카테고리 배정 대상 계좌 (poco_account_id 포함)
        "primary_accounts": primary_accounts         # 주거래 통장 (참고용, 카테고리 배정 제외)
    }
