import json
from unittest.mock import AsyncMock, patch
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

@patch("app.budget_recommend_routes.fetch_budget_recommend_features", new_callable=AsyncMock)
def test_budget_recommend_success(mock_fetch):
    # DB에서 반환될 데이터 Mocking
    mock_fetch.return_value = {
        "user_id": "1",
        "year_month": "202604",
        "total_budget": 3000000,
        "available_categories": [
            {"main_category_id": 1, "category_name": "식비"},
            {"main_category_id": 2, "category_name": "교통"},
            {"main_category_id": 3, "category_name": "쇼핑"},
            {"main_category_id": 4, "category_name": "여가"}
        ],
        "last_month_spending": [
            {"main_category_id": 1, "category_name": "식비", "spent_amount": 620000, "transaction_count": 45},
            {"main_category_id": 2, "category_name": "교통", "spent_amount": 98000, "transaction_count": 30},
            {"main_category_id": 3, "category_name": "쇼핑", "spent_amount": 415000, "transaction_count": 12},
            {"main_category_id": 4, "category_name": "여가", "spent_amount": 180000, "transaction_count": 8}
        ],
        "category_accounts": []
    }

    # API 호출용 간소화된 Payload
    payload = {
        "user_id": 1,
        "year_month": "202604"
    }
    
    response = client.post("/api/v1/budget-recommend", json=payload)
    
    # HTTP 상태 확인
    assert response.status_code == 200, f"Error: {response.text}"
    
    data = response.json()
    
<<<<<<< HEAD
    assert isinstance(data, list)
    
    print("\n========== [AI 예산 추천 결과 (List)] ==========")
    print(json.dumps(data, indent=2, ensure_ascii=False))
    print("================================================\n")
    
    # 비즈니스 규칙: 총합이 예산을 넘지 않아야 함
    total_recommended = sum(item.get("recommended_amount", 0) for item in data)
    assert total_recommended <= 3000000
    
    # 모든 카테고리에 대해 추천 예산이 빠짐없이 생성되어야 함
    available_ids = {1, 2, 3, 4}
    recommended_ids = {item["main_category_id"] for item in data}
=======
    # 주요 반환 구조 검사
    assert "recommended_budgets" in data
    
    print("\n========== [AI 예산 추천 결과] ==========")
    print(json.dumps(data, indent=2, ensure_ascii=False))
    print("=========================================\n")
    
    assert "total_recommended" in data
    assert "unallocated_amount" in data
    assert "summary" in data
    assert "key_changes" in data
    
    # 비즈니스 규칙: 총합이 예산을 넘지 않아야 함
    assert data["total_recommended"] <= 3000000
    
    # 모든 카테고리에 대해 추천 예산이 빠짐없이 생성되어야 함
    available_ids = {1, 2, 3, 4}
    recommended_ids = {item["main_category_id"] for item in data["recommended_budgets"]}
>>>>>>> cffcf6dc576de0528dbf05926d521c1a315dabfd
    assert available_ids == recommended_ids


def test_budget_recommend_invalid_payload():
    payload = {
        # 누락된 필수 필드 (year_month 없음)
        "user_id": 2
    }
    
    response = client.post("/api/v1/budget-recommend", json=payload)
    assert response.status_code == 422
