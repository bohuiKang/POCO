import json
import os
import argparse
from pathlib import Path

import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

# ─────────────────────────────────────────
# 설정
# ─────────────────────────────────────────
REFINED_DIR = Path("data")

from dotenv import load_dotenv
load_dotenv()
DEFAULT_DB_URL = os.environ.get("DATABASE_URL")


# ─────────────────────────────────────────
# DB 연결
# ─────────────────────────────────────────
def get_connection(db_url: str):
    import psycopg
    return psycopg.connect(db_url)


# ─────────────────────────────────────────
# poco_core 데이터 전체 초기화 + public 정리
# ─────────────────────────────────────────
def cleanup_and_reset(conn):
    with conn.cursor() as cur:
        cur.execute("DROP TABLE IF EXISTS public.card_benefits CASCADE;")
        cur.execute("DROP TABLE IF EXISTS public.cards CASCADE;")
        cur.execute("TRUNCATE poco_core.card_product_benefits RESTART IDENTITY CASCADE;")
        cur.execute("TRUNCATE poco_core.card_products RESTART IDENTITY CASCADE;")
    conn.commit()
    print("  🗑️  public 잘못된 테이블 삭제 완료")
    print("  🔄  poco_core 데이터 초기화 완료 (ID 1번부터 재시작)")


# ─────────────────────────────────────────
# fee 문자열 → 숫자 변환 ("없음" 등 → 0)
# ─────────────────────────────────────────
def parse_annual_fee(fee_str) -> float:
    if fee_str is None:
        return 0.0
    if isinstance(fee_str, (int, float)):
        return float(fee_str)
    import re
    numbers = re.findall(r'\d+', str(fee_str).replace(',', ''))
    return float(numbers[0]) if numbers else 0.0


# ─────────────────────────────────────────
# 신용카드 여부 확인 → True면 제외
# ─────────────────────────────────────────
def is_credit_card(card: dict) -> bool:
    return card.get("card_type", "") == "신용"


# ─────────────────────────────────────────
# 할인 혜택이 하나라도 있는지 확인
# ─────────────────────────────────────────
def has_discount_benefit(benefits: list) -> bool:
    return any(b.get("benefit_type") == "discount_rate" for b in benefits)


# ─────────────────────────────────────────
# 카드 insert → poco_core.card_products
# ─────────────────────────────────────────
def insert_card(conn, card: dict) -> int:
    annual_fee = parse_annual_fee(card.get("fee"))
    required_performance = card.get("required_performance", 0)

    with conn.cursor() as cur:
        cur.execute("""
            INSERT INTO poco_core.card_products
                (card_issuer_name, card_name, card_type_name,
                 annual_fee, card_image_url, card_description, status)
            VALUES (%s, %s, %s, %s, %s, %s, 'ACTIVE')
            RETURNING card_product_id
        """, (
            card.get("company"),
            card.get("card_name"),
            card.get("card_type"),
            annual_fee,
            card.get("image_url"),
            str(required_performance),
        ))
        row = cur.fetchone()

    return row[0]


# ─────────────────────────────────────────
# 혜택 insert → poco_core.card_product_benefits
# card_product_benefit_id = 카드별 1, 2, 3 ... 수동 입력
# ─────────────────────────────────────────
def insert_benefits(conn, card_product_id: int, benefits: list) -> int:
    discount_benefits = [b for b in benefits if b.get("benefit_type") == "discount_rate"]

    with conn.cursor() as cur:
        for benefit_order, b in enumerate(discount_benefits, start=1):
            discount_rate = float(b.get("benefit_value") or 0)
            discount_rate = max(0.0, min(100.0, discount_rate))

            # 본인 제외 나머지 모든 혜택의 summary 모음
            other_summaries = [
                other.get("benefit_summary", "")
                for other in benefits
                if other is not b
            ]
            benefit_summary = "\n".join(s for s in other_summaries if s)

            cur.execute("""
                INSERT INTO poco_core.card_product_benefits
                    (card_product_benefit_id, card_product_id, benefit_name,
                     benefit_category_name, discount_rate, benefit_limit_amount,
                     raw_description, benefit_summary)
                VALUES (%s, %s, %s, %s, %s, 0, %s, %s)
            """, (
                benefit_order,               # card_product_benefit_id = 1, 2, 3 ...
                card_product_id,
                b.get("benefit_summary"),    # benefit_name
                b.get("category"),           # benefit_category_name
                discount_rate,
                b.get("raw_description"),    # raw_description
                benefit_summary,             # benefit_summary ← 나머지 혜택 모음
            ))

    return len(discount_benefits)


# ─────────────────────────────────────────
# 파일 적재
# ─────────────────────────────────────────
def load_one_file(conn, filepath: Path) -> dict:
    try:
        data = json.loads(filepath.read_text(encoding="utf-8"))
        cards = data if isinstance(data, list) else [data]

        inserted = 0
        skipped = 0

        for card in cards:
            card_name = card.get("card_name", "Unknown")
            benefits = card.get("benefits", [])

            # 신용카드 제외
            if is_credit_card(card):
                print(f"  ⏭️  {card_name} → 신용카드 제외")
                skipped += 1
                continue

            # 할인 혜택 없는 카드 제외
            if not has_discount_benefit(benefits):
                print(f"  ⏭️  {card_name} → 할인 혜택 없음, 제외")
                skipped += 1
                continue

            card_product_id = insert_card(conn, card)
            benefit_count = insert_benefits(conn, card_product_id, benefits)
            print(f"  ✅ {card_name} (card_id={card_product_id}) → 혜택 {benefit_count}개 (benefit_id 1~{benefit_count})")
            inserted += 1

        conn.commit()
        print(f"\n  📊 {filepath.name}: 적재 {inserted}개 / 제외 {skipped}개")
        return {"status": "success", "card_name": filepath.name, "benefit_count": inserted, "error": None}

    except Exception as e:
        conn.rollback()
        error_msg = str(e)
        print(f"  ❌ {filepath.name} 에러 → {error_msg}")
        return {"status": "failed", "card_name": filepath.stem, "benefit_count": 0, "error": error_msg}


# ─────────────────────────────────────────
# 결과 확인
# ─────────────────────────────────────────
def print_summary(conn):
    with conn.cursor() as cur:
        cur.execute("SELECT COUNT(*) FROM poco_core.card_products")
        card_count = cur.fetchone()[0]

        cur.execute("SELECT COUNT(*) FROM poco_core.card_product_benefits")
        benefit_count = cur.fetchone()[0]

        cur.execute("""
            SELECT p.card_product_id, p.card_name, p.card_issuer_name,
                   COUNT(b.card_product_benefit_id) AS benefit_count
            FROM poco_core.card_products p
            LEFT JOIN poco_core.card_product_benefits b ON p.card_product_id = b.card_product_id
            GROUP BY p.card_product_id, p.card_name, p.card_issuer_name
            ORDER BY p.card_product_id
            LIMIT 20
        """)
        rows = cur.fetchall()

    print(f"\n{'='*55}")
    print(f"  DB 적재 현황 (poco_core)")
    print(f"  전체 카드 수: {card_count}개 / 전체 혜택 수: {benefit_count}개")
    print(f"{'─'*55}")
    for row in rows:
        print(f"  [{row[0]}] {row[1]} ({row[2]}): {row[3]}개 혜택")
    print(f"{'='*55}")


# ─────────────────────────────────────────
# 메인
# ─────────────────────────────────────────
def main(db_url: str):
    print(f"\n{'='*55}")
    print(f"  Step 2: 정제 JSON → poco_core 적재")
    print(f"  DB: {db_url.split('@')[-1] if '@' in db_url else db_url}")
    print(f"{'='*55}\n")

    refined_files = list(REFINED_DIR.glob("*.json"))
    if not refined_files:
        print(f"⚠️  {REFINED_DIR}/ 에 JSON 파일이 없습니다.")
        return

    print(f"JSON 파일 {len(refined_files)}개 발견\n")

    conn = get_connection(db_url)
    try:
        cleanup_and_reset(conn)

        results = {"success": [], "failed": []}
        for i, filepath in enumerate(sorted(refined_files), 1):
            print(f"\n[{i}/{len(refined_files)}] {filepath.name}")
            result = load_one_file(conn, filepath)
            results[result["status"]].append(result)

        print(f"\n적재 완료: 성공 {len(results['success'])}개 / 실패 {len(results['failed'])}개")
        if results["failed"]:
            for r in results["failed"]:
                print(f"  - {r['card_name']}: {r['error']}")

        print_summary(conn)

    finally:
        conn.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--db", default=DEFAULT_DB_URL)
    args = parser.parse_args()
    main(args.db)