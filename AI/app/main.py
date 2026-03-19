<<<<<<< HEAD
from fastapi import FastAPI, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.connection import get_db
=======
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
>>>>>>> cffcf6dc576de0528dbf05926d521c1a315dabfd
from app.routes import router
from app.monthly_report_routes import router as monthly_report_router
from app.budget_recommend_routes import router as budget_recommend_router

app = FastAPI(
    title="Card Benefit Simulation AI Agent API",
    description="사용자 소비 패턴 기반 카드 혜택 시뮬레이션 및 추천 설명 API",
    version="1.0.0"
)

app.include_router(router)
app.include_router(monthly_report_router)
app.include_router(budget_recommend_router)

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
