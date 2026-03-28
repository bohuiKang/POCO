import os
import json
import logging
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.connection import get_db
from app.models.burndown_model import BurndownRequest, BurndownResponse, CategoryBurndown
from app.services.burndown_repository import fetch_burndown_features
from app.agent.burndown_prompt import BURNDOWN_SYSTEM_PROMPT

from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1", tags=["Burndown"])

@router.post("/budget-burndown", response_model=BurndownResponse)
async def get_budget_burndown(payload: BurndownRequest, db: AsyncSession = Depends(get_db)):
    try:
        # 1. DB에서 피처 조회
        features = await fetch_burndown_features(db, payload.user_id, payload.year_month)
        
        categories = features.get("categories", [])
        
        # 2. Python으로 수치 계산 (D-day 및 위험도)
        risky_categories_for_llm = []
        
        for cat in categories:
            remaining = cat["target_amount"] - cat["spent_amount"]
            daily_avg = cat["daily_avg_weighted"]
            
            if remaining <= 0:
                cat["exhaustion_days_left"] = 0
                cat["risk_level"] = "DANGER"
            elif daily_avg > 0:
                days_left = int(remaining / daily_avg)
                cat["exhaustion_days_left"] = days_left
                
                if days_left <= 7:
                    cat["risk_level"] = "DANGER"
                elif days_left <= 15:
                    cat["risk_level"] = "WARNING"
                else:
                    cat["risk_level"] = "SAFE"
            else:
                cat["exhaustion_days_left"] = None
                cat["risk_level"] = "SAFE"
                
            cat["risk_comment"] = None
            
            # 위험 카테고리는 LLM 통과 대상
            if cat["risk_level"] in ["DANGER", "WARNING"]:
                risky_categories_for_llm.append({
                    "category_name": cat["category_name"],
                    "risk_level": cat["risk_level"],
                    "exhaustion_days_left": cat["exhaustion_days_left"],
                    "top_merchants": cat["top_merchants"],
                    "daily_avg_weighted": cat["daily_avg_weighted"]
                })
        
        # 3. 위험 카테고리가 있다면 LLM 호출하여 코멘트 생성
        llm_comments = {}
        if risky_categories_for_llm:
            try:
                llm = ChatOpenAI(
                    model="gpt-4o",
                    temperature=0.3,
                    base_url="https://gms.ssafy.io/gmsapi/api.openai.com/v1",
                    api_key=os.environ.get("GMS_KEY", "")
                )
                
                context_msg = f"""
                [위험/주의 카테고리 데이터]
                {json.dumps(risky_categories_for_llm, ensure_ascii=False, indent=2)}
                """
                
                messages = [
                    SystemMessage(content=BURNDOWN_SYSTEM_PROMPT),
                    HumanMessage(content=context_msg)
                ]
                
                response = llm.invoke(messages)
                
                # 결과 파싱
                raw_text = response.content.strip()
                if raw_text.startswith("```json"):
                    raw_text = raw_text[7:]
                if raw_text.endswith("```"):
                    raw_text = raw_text[:-3]
                raw_text = raw_text.strip()
                
                parsed = json.loads(raw_text)
                llm_comments = parsed.get("comments", {})
                
            except Exception as e:
                logger.error(f"LLM 코멘트 생성 실패: {e}")
                # LLM 실패해도 기본 로직은 화면에 표시되도록 에러를 무시합니다.
        
        # 4. 코멘트 병합
        for cat in categories:
            if cat["category_name"] in llm_comments:
                cat["risk_comment"] = llm_comments[cat["category_name"]]
        
        # 5. 응답 구성
        return BurndownResponse(
            user_id=payload.user_id,
            year_month=payload.year_month,
            today=features["today"],
            days_elapsed=features["days_elapsed"],
            days_remaining=features["days_remaining"],
            categories=[CategoryBurndown(**c) for c in categories]
        )
        
    except Exception as e:
        logger.exception("Budget Burndown API Error")
        raise HTTPException(status_code=500, detail=str(e))
