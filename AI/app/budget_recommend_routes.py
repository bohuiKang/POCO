from fastapi import APIRouter, HTTPException, Depends
from pydantic import ValidationError
from sqlalchemy.ext.asyncio import AsyncSession

<<<<<<< HEAD
from typing import List
from app.db.connection import get_db
from app.services.budget_repository import fetch_budget_recommend_features
from app.models.budget_recommend import BudgetRecommendRequest, RecommendedCategory
=======
from app.db.connection import get_db
from app.services.budget_repository import fetch_budget_recommend_features
from app.models.budget_recommend import BudgetRecommendRequest, BudgetRecommendResponse
>>>>>>> cffcf6dc576de0528dbf05926d521c1a315dabfd
from app.agent.budget_recommend_agent import budget_recommend_agent

router = APIRouter(prefix="/api/v1", tags=["Budget Recommendation"])


<<<<<<< HEAD
@router.post("/budget-recommend", response_model=List[RecommendedCategory])
=======
@router.post("/budget-recommend", response_model=BudgetRecommendResponse)
>>>>>>> cffcf6dc576de0528dbf05926d521c1a315dabfd
async def recommend_budget(payload: BudgetRecommendRequest, db: AsyncSession = Depends(get_db)):
    """
    Spring 백엔드는 user_id, year_month 만 전송합니다.
    AI 서버는 직접 DB에 접속하여 필요한 예산 정보를 취합 후 추천을 생성합니다.
    """
    
    try:
        # DB에서 직접 AI 분석용 피처 취합
        feature_data = await fetch_budget_recommend_features(
            session=db,
            user_id=payload.user_id,
            year_month=payload.year_month
        )
    except ValueError as ve:
        raise HTTPException(status_code=404, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"DB 조회 중 오류 발생: {e}")

    initial_state = {
        "feature_json": feature_data,
        "raw_response": "",
        "parsed_json": {},
        "error": "",
        "retry_count": 0,
    }

    result = budget_recommend_agent.invoke(initial_state)

    if result.get("error"):
        raise HTTPException(
            status_code=500,
            detail=f"AI Agent 예산 추천 생성 실패: {result['error']}",
        )

    response_json = result.get("parsed_json")
    if not response_json:
        raise HTTPException(
            status_code=500,
            detail="AI Agent가 유효한 추천 데이터를 반환하지 않았습니다.",
        )

    try:
<<<<<<< HEAD
        # FastAPI가 response_model에 맞춰 List[RecommendedCategory]로 알아서 파싱/직렬화함
        return response_json.get("recommended_budgets", [])
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"응답 배열 생성 오류: {e}",
=======
        return BudgetRecommendResponse(**response_json)
    except ValidationError as e:
        raise HTTPException(
            status_code=500,
            detail=f"생성된 응답 스키마 오류: {e.errors()}",
>>>>>>> cffcf6dc576de0528dbf05926d521c1a315dabfd
        )
