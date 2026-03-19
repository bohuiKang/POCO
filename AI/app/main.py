from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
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
