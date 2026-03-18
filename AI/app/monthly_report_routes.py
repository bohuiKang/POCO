from fastapi import APIRouter, HTTPException
from pydantic import ValidationError

from app.models.monthly_report import MonthlyReportRequest, MonthlyReportResponse
from app.agent.monthly_report_agent import monthly_report_agent

router = APIRouter(prefix="/api/v1", tags=["Monthly Report"])

@router.post("/monthly-report", response_model=MonthlyReportResponse)
async def generate_monthly_report(payload: MonthlyReportRequest):
    """
    Spring 백엔드에서 전송한 월간 소비 데이터(Feature JSON)를 기반으로 
    AI Agent를 호출하여 텍스트 리포트를 (JSON 형식으로) 생성합니다.
    """
    
    # LangGraph StateGraph 실행
    initial_state = {
        "feature_json": payload.model_dump(),
        "raw_response": "",
        "parsed_json": {},
        "error": "",
        "retry_count": 0
    }
    
    # 에이전트 호출
    result = monthly_report_agent.invoke(initial_state)
    
    if result.get("error"):
        raise HTTPException(status_code=500, detail=f"AI Agent 응답 생성 실패: {result['error']}")
        
    response_json = result.get("parsed_json")
    if not response_json:
        raise HTTPException(status_code=500, detail="AI Agent가 유효한 JSON 데이터를 반환하지 않았습니다.")
    
    try:
        return MonthlyReportResponse(**response_json)
    except ValidationError as e:
        raise HTTPException(status_code=500, detail=f"생성된 응답 스키마 오류: {e.errors()}")
