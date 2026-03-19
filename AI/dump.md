# 테스트를 위한 초기 DB 덤프 (dummy data)

FastAPI 서버에서 DB를 직접 조회하는 로직을 테스트하기 위해 `user_id = 1`에 대한 초기 데이터를 세팅하는 SQL 스크립트입니다. DB 툴(DBeaver, pgAdmin 등)이나 psql 터미널에서 실행해 주세요.

## 1. 테스트 유저 생성
> `poco_core.users` (연봉 또는 월 총예산 세팅)

```sql
INSERT INTO poco_core.users (
    user_id, name, phone_number, salary_amount, salary_day, onboarding_status, status
) VALUES (
    1, '테스트유저', '010-1234-5678', 3000000, 25, 'COMPLETED', 'ACTIVE'
) ON CONFLICT (user_id) DO NOTHING;
```

## 2. 대분류 카테고리 (필요 시)
> `poco_core.main_categories`

```sql
INSERT INTO poco_core.main_categories (main_category_id, category_name) VALUES 
(1, '식비'),
(2, '교통'),
(3, '쇼핑'),
(4, '여가')
ON CONFLICT (main_category_id) DO NOTHING;
```


> `analytics.user_monthly_category_spending`

```sql
INSERT INTO analytics.user_monthly_category_spending (
    user_id, year_month, main_category_id, spent_amount, transaction_count
) VALUES
(1, '202603', 1, 620000, 45),
(1, '202603', 2, 98000, 30),
(1, '202603', 3, 415000, 12),
(1, '202603', 4, 180000, 8)
ON CONFLICT (user_id, year_month, main_category_id) DO NOTHING;
```

## API 테스트 방법
데이터를 모두 넣은 뒤 서버를 켜고 아래 cURL로 요청해보세요:

```bash
curl -X POST "http://localhost:8000/api/v1/budget-recommend" \
-H "Content-Type: application/json" \
-d '{"user_id": 1, "year_month": "202604"}'
```
