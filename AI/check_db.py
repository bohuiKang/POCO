import asyncio
import os
from sqlalchemy import text
from app.db.connection import engine

async def check_connection():
    print(f"📡 연결 시도 중... (Host: {os.environ.get('DB_HOST')})")
    try:
        # DB 엔진에서 비동기 커넥션을 하나 가져와서 아주 단순한 쿼리("SELECT 1")를 날려봅니다.
        async with engine.connect() as conn:
            result = await conn.execute(text("SELECT 1"))
            # 쿼리가 정상적으로 실행되었다면 연결 완료!
            print("=======================================")
            print("✅ DB 연결 성공! (PostgreSQL 접속 확인 완료)")
            print("=======================================")
    except Exception as e:
        print("=======================================")
        print("❌ DB 연결 실패! 아래 에러 메시지를 확인하세요:")
        print(e)
        print("=======================================")
    finally:
        # 테스트 스크립트가 끝날 때 엔진(connection pool)을 깔끔하게 닫아줍니다.
        await engine.dispose()

if __name__ == "__main__":
    # 비동기 함수 실행
    asyncio.run(check_connection())
