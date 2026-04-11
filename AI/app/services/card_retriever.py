import os
from typing import List, Dict, Any
from dotenv import load_dotenv

from app.services.gms_embedding import GMSOpenAIEmbeddings
from langchain_chroma import Chroma

load_dotenv()

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROMA_PERSIST_DIR = os.path.join(BASE_DIR, "chroma_db")

class CardRetriever:
    """하이브리드 RAG (메타데이터 필터링) 검색을 담당하는 클래스"""

    def __init__(self):
        gms_key = os.environ.get("GMS_KEY", "")
        self.embeddings = GMSOpenAIEmbeddings(api_key=gms_key)
        
        # ChromaDB 로드
        self.vectorstore = Chroma(
            persist_directory=CHROMA_PERSIST_DIR,
            embedding_function=self.embeddings,
            collection_name="card_benefits"
        )

    def retrieve_relevant_benefits(self, spending_profile: Dict[str, Any], candidate_card_ids: List[int], k: int = 5) -> str:
        """
        사용자의 최고 지출 카테고리를 추출하여 쿼리를 만들고,
        전달받은 candidate_card_ids 에 해당하는 혜택들 중에서 가장 관련성 높은 k개를 가져옵니다.
        """
        # 1. 쿼리 생성 (소비 카테고리 기반)
        categories = spending_profile.get("categories", {})
        if not categories:
            query = "일상 혜택, 결제 할인"
        else:
            # 상위 3개 지출 카테고리 추출
            sorted_cats = sorted(categories.items(), key=lambda x: x[1], reverse=True)[:3]
            top_cat_names = [cat for cat, _ in sorted_cats]
            query = f"{', '.join(top_cat_names)} 관련 혜택 및 할인"
            
        print(f"[RAG] 검색 쿼리: {query} (필터 대상 카드 ID: {candidate_card_ids})")

        # 2. 메타데이터 필터 생성 (후보 카드 ID)
        if candidate_card_ids:
            # ChromaDB의 $in 연산자를 사용하여 필터링
            filter_dict = {"card_id": {"$in": candidate_card_ids}}
        else:
            filter_dict = None

        # 3. Vector DB 검색 수행 (점수 포함 - 유사도가 비슷한 항목은 모두 포함)
        # ChromaDB는 L2 distance를 반환 → 낮을수록 유사도 높음
        SIMILARITY_TIE_MARGIN = 0.05  # 최고 점수 기준 +5% 이내는 동점으로 간주

        try:
            docs_with_scores = self.vectorstore.similarity_search_with_score(
                query=query,
                k=k * 3,  # 충분한 후보 확보 후 tie 범위 필터링
                filter=filter_dict
            )

            if not docs_with_scores:
                return "관련된 상세 혜택 약관 정보를 찾지 못했습니다."

            # 거리 기준 정렬 (오름차순 = 유사도 높은 순)
            docs_with_scores.sort(key=lambda x: x[1])

            # 최상위 점수 기준으로 tie 범위 내 항목 모두 포함 (최소 k개는 보장)
            best_score = docs_with_scores[0][1]
            tie_threshold = best_score + SIMILARITY_TIE_MARGIN

            selected = []
            for doc, score in docs_with_scores:
                if score <= tie_threshold or len(selected) < k:
                    selected.append((doc, score))
                else:
                    break

            print(f"[RAG] {len(docs_with_scores)}건 후보 → tie 포함 {len(selected)}건 선택 (최고={best_score:.4f}, 임계={tie_threshold:.4f})")

            # LLM 프롬프트 주입용 텍스트 구성
            result_text = "### 💡 사용자 맞춤형 혜택 약관 (Vector 검색 결과)\n"
            for idx, (doc, score) in enumerate(selected, 1):
                raw_desc = doc.page_content.replace("\n", " ")
                result_text += f"{idx}. [거리:{score:.4f}] {raw_desc}\n"

            return result_text

        except Exception as e:
            print(f"[RAG] 검색 중 에러 발생: {e}")
            return "상세 혜택 정보를 불러오지 못했습니다. 기존 요약 정보를 기반으로 평가하세요."

    def retrieve_top_card_ids(self, spending_profile: Dict[str, Any], candidate_card_ids: List[int], top_n: int = 15) -> List[int]:
        """소비 카테고리와 가장 연관성 높은 혜택을 가진 카드의 ID 목록을 반환합니다."""
        categories = spending_profile.get("categories", {})
        if not categories:
            temp_query = "일상 혜택, 결제 할인"
        else:
            sorted_cats = sorted(categories.items(), key=lambda x: x[1], reverse=True)[:3]
            top_cat_names = [cat for cat, _ in sorted_cats]
            temp_query = f"{', '.join(top_cat_names)} 관련 혜택 및 할인"

        filter_dict = {"card_id": {"$in": candidate_card_ids}} if candidate_card_ids else None

        try:
            # 여러 개의 혜택 조항이 검색될 수 있으므로 (동일 카드의 여러 조항), top_n보다 넉넉하게 검색
            docs = self.vectorstore.similarity_search(query=temp_query, k=top_n * 3, filter=filter_dict)
            selected_ids = []
            seen = set()
            for doc in docs:
                cid = doc.metadata.get("card_id")
                if cid is not None and cid not in seen:
                    selected_ids.append(cid)
                    seen.add(cid)
                    if len(selected_ids) >= top_n:
                        break
            
            print(f"[RAG Filter] 입력 후보: {len(candidate_card_ids)}개 → RAG 필터 후: {len(selected_ids)}개")
            return selected_ids
        except Exception as e:
            print(f"[RAG Filter] 오류 발생: {e}, 필터링 없이 전체 반환")
            return candidate_card_ids


# 전역 싱글톤 인스턴스
retriever_instance = None

def get_retriever():
    global retriever_instance
    if retriever_instance is None:
        retriever_instance = CardRetriever()
    return retriever_instance
