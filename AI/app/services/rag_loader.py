import os
import sys
import pandas as pd
from dotenv import load_dotenv

# 실행 위치에 관계없이 'AI' 루트 폴더를 python path에 추가
AI_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if AI_ROOT not in sys.path:
    sys.path.insert(0, AI_ROOT)

from app.services.gms_embedding import GMSOpenAIEmbeddings
from langchain_chroma import Chroma
from langchain_core.documents import Document

load_dotenv()

# 상수 정의
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
CHROMA_PERSIST_DIR = os.path.join(BASE_DIR, "chroma_db")

CARD_PRODUCTS_FILE = os.path.join(DATA_DIR, "card_products.csv")
CARD_BENEFITS_FILE = os.path.join(DATA_DIR, "card_product_benefits.csv")


def initialize_vector_db():
    """CSV 데이터를 읽어 ChromaDB에 적재합니다."""
    print("🚀 Vector DB 초기화 시작...")

    if not os.path.exists(CARD_PRODUCTS_FILE) or not os.path.exists(CARD_BENEFITS_FILE):
        print(f"❌ 데이터 파일을 찾을 수 없습니다: {DATA_DIR}")
        return

    # 1. 데이터 로드
    df_cards = pd.read_csv(CARD_PRODUCTS_FILE)
    df_benefits = pd.read_csv(CARD_BENEFITS_FILE)

    # card_id 기준으로 카드 이름을 매핑하기 위한 딕셔너리
    card_name_map = {int(cid): name for cid, name in zip(df_cards['card_product_id'], df_cards['card_name'])}

    documents = []

    # 2. 혜택 데이터를 순회하며 Document 생성
    for _, row in df_benefits.iterrows():
        card_id = int(row['card_product_id'])
        card_name = card_name_map.get(card_id, "알 수 없는 카드")
        benefit_name = str(row['benefit_name'])
        category = str(row['benefit_category_name'])
        raw_desc = str(row['raw_description'])

        # NaN 체크
        if pd.isna(row['raw_description']) or raw_desc.lower() == 'nan':
            raw_desc = benefit_name

        # 메타데이터 구성
        metadata = {
            "card_id": card_id,
            "card_name": card_name,
            "category": category,
            "benefit_name": benefit_name,
            "discount_rate": float(row['discount_rate']) if pd.notna(row['discount_rate']) else 0.0
        }

        # 임베딩할 텍스트 구성 (검색이 잘 되도록 카드명, 카테고리, 혜택명을 포함)
        page_content = f"[{card_name}] {category} 카테고리 - {benefit_name}\n상세 혜택 약관:\n{raw_desc}"

        doc = Document(page_content=page_content, metadata=metadata)
        documents.append(doc)

    print(f"✅ 총 {len(documents)}개의 혜택 문서를 생성했습니다.")

    # 3. ChromaDB에 저장 (GMS API 직접 호출 방식 커스텀 임베딩 사용)
    gms_key = os.environ.get("GMS_KEY", "")
    embeddings = GMSOpenAIEmbeddings(api_key=gms_key)

    print("⏳ ChromaDB에 임베딩 및 저장 중 (시간이 소요될 수 있습니다)...")
    vectorstore = Chroma.from_documents(
        documents=documents,
        embedding=embeddings,
        persist_directory=CHROMA_PERSIST_DIR,
        collection_name="card_benefits"
    )

    print(f"🎉 성공적으로 ChromaDB에 데이터를 적재했습니다. (경로: {CHROMA_PERSIST_DIR})")


if __name__ == "__main__":
    initialize_vector_db()
