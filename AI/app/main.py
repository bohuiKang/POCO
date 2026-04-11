from fastapi import FastAPI, Depends, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.connection import get_db
from app.routes import router
from app.monthly_report_routes import router as monthly_report_router
from app.budget_recommend_routes import router as budget_recommend_router
from app.burndown_routes import router as burndown_router
import logging

logger = logging.getLogger(__name__)

app = FastAPI(
    title="Card Benefit Simulation AI Agent API",
    description="사용자 소비 패턴 기반 카드 혜택 시뮬레이션 및 추천 설명 API",
    version="1.0.0"
)

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    body = await request.body()
    logger.error("[422 Validation Error] body: %s", body.decode())
    logger.error("[422 Validation Error] errors: %s", exc.errors())
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors(), "body_received": body.decode()}
    )

app.include_router(router)
app.include_router(monthly_report_router)
app.include_router(budget_recommend_router)
app.include_router(burndown_router)

@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "ok", "message": "API server is running normally."}

@app.get("/health/db", tags=["Health"])
async def health_check_db(db: AsyncSession = Depends(get_db)):
    """DB 연결이 정상적인지 확인하는 체크 포인트"""
    try:
        await db.execute(text("SELECT 1"))
        return {"status": "ok", "message": "DB connection is successful"}
    except Exception as e:
        return {"status": "error", "message": f"DB connection failed: {str(e)}"}
