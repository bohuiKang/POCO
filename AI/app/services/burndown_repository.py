from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from typing import Any
import calendar
from datetime import date


async def fetch_burndown_features(session: AsyncSession, user_id: int, year_month: str) -> dict[str, Any]:
    """
    예산 소진 예측에 필요한 데이터를 DB에서 조회합니다:
    - poco_core.budgets: 카테고리별 목표 예산
    - poco_core.main_categories: 카테고리명 매핑
    - poco_core.transactions: 이번 달 1일~오늘까지 일별 소비 + 소분류 TOP 패턴
    """
    today = date.today()
    year = int(year_month[:4])
    month = int(year_month[4:6])
    days_in_month = calendar.monthrange(year, month)[1]

    # 이번 달 1일 ~ 오늘
    month_start = date(year, month, 1)
    days_elapsed = (today - month_start).days + 1  # 오늘 포함
    days_remaining = days_in_month - days_elapsed

    # 최근 7일 시작일
    from datetime import timedelta
    recent_7_start = today - timedelta(days=6)  # 오늘 포함 7일

    # 1. 이번 달 예산 목표
    budget_query = text("""
        SELECT b.main_category_id, mc.category_name, b.target_amount
        FROM poco_core.budgets b
        JOIN poco_core.main_categories mc ON b.main_category_id = mc.main_category_id
        WHERE b.user_id = :user_id
          AND b.year_month = :year_month
    """)
    budget_result = await session.execute(budget_query, {"user_id": user_id, "year_month": year_month})
    budgets = [dict(row._mapping) for row in budget_result.fetchall()]

    if not budgets:
        return {
            "today": today.isoformat(),
            "days_elapsed": days_elapsed,
            "days_remaining": days_remaining,
            "categories": []
        }

    category_ids = [b["main_category_id"] for b in budgets]

    # 2. 카테고리별 이번 달 누적 소비 + 최근 7일 소비
    spending_query = text("""
        SELECT
            t.main_category_id,
            SUM(ABS(t.transaction_amount)) AS total_spent,
            SUM(CASE WHEN DATE(t.transaction_at) >= :recent_start THEN ABS(t.transaction_amount) ELSE 0 END) AS recent_7d_spent
        FROM poco_core.transactions t
        WHERE t.user_id = :user_id
          AND t.main_category_id = ANY(:category_ids)
          AND t.is_reflected_in_spending = true
          AND DATE(t.transaction_at) BETWEEN :month_start AND :today
          AND t.transaction_kind IN ('CHECK_CARD', 'ACCOUNT_WITHDRAWAL', 'ACCOUNT_TRANSFER')
        GROUP BY t.main_category_id
    """)
    spending_result = await session.execute(spending_query, {
        "user_id": user_id,
        "category_ids": category_ids,
        "month_start": month_start,
        "today": today,
        "recent_start": recent_7_start,
    })
    spending_map = {row.main_category_id: dict(row._mapping) for row in spending_result.fetchall()}

    # 3. 카테고리별 TOP 2 가맹점
    merchants_query = text("""
        SELECT
            t.main_category_id,
            t.merchant_name,
            SUM(ABS(t.transaction_amount)) AS merchant_total
        FROM poco_core.transactions t
        WHERE t.user_id = :user_id
          AND t.main_category_id = ANY(:category_ids)
          AND t.is_reflected_in_spending = true
          AND DATE(t.transaction_at) BETWEEN :month_start AND :today
          AND t.transaction_kind IN ('CHECK_CARD', 'ACCOUNT_WITHDRAWAL', 'ACCOUNT_TRANSFER')
          AND t.merchant_name IS NOT NULL
        GROUP BY t.main_category_id, t.merchant_name
        ORDER BY t.main_category_id, merchant_total DESC
    """)
    merchants_result = await session.execute(merchants_query, {
        "user_id": user_id,
        "category_ids": category_ids,
        "month_start": month_start,
        "today": today,
    })

    # 카테고리별 TOP 2 가맹점 정리
    merchants_map: dict[int, list[str]] = {}
    for row in merchants_result.fetchall():
        cat_id = row.main_category_id
        if cat_id not in merchants_map:
            merchants_map[cat_id] = []
        if len(merchants_map[cat_id]) < 2:
            merchants_map[cat_id].append(row.merchant_name)

    # 4. 가중 일평균 계산 및 카테고리 데이터 구성
    categories = []
    recent_7d = min(days_elapsed, 7)
    older_days = max(days_elapsed - 7, 0)

    for b in budgets:
        cat_id = b["main_category_id"]
        sp = spending_map.get(cat_id, {})
        total_spent = int(sp.get("total_spent") or 0)
        recent_7d_spent = int(sp.get("recent_7d_spent") or 0)
        older_spent = total_spent - recent_7d_spent

        # 가중 일평균: 최근 7일 2배 가중
        weighted_sum = recent_7d_spent * 2 + older_spent
        weighted_days = recent_7d * 2 + older_days
        daily_avg_weighted = round(weighted_sum / weighted_days, 2) if weighted_days > 0 else 0.0

        categories.append({
            "category_id": cat_id,
            "category_name": b["category_name"],
            "target_amount": int(b["target_amount"]),
            "spent_amount": total_spent,
            "daily_avg_weighted": daily_avg_weighted,
            "top_merchants": merchants_map.get(cat_id, []),
        })

    return {
        "today": today.isoformat(),
        "days_elapsed": days_elapsed,
        "days_remaining": days_remaining,
        "categories": categories,
    }
