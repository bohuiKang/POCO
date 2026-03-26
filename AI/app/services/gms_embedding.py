import os
import requests
from typing import List, Optional
from langchain_core.embeddings import Embeddings
from dotenv import load_dotenv

load_dotenv()

class GMSOpenAIEmbeddings(Embeddings):
    """
    GMS 프록시의 OpenAI 호환 /v1/embeddings 엔드포인트를 사용하는 커스텀 임베딩 클래스.
    langchain_openai는 tiktoken 배치 처리 방식이 GMS와 호환되지 않으므로, 
    직접 requests로 API를 호출합니다.
    """

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.environ.get("GMS_KEY", "")
        if not self.api_key:
            raise ValueError("GMS_KEY 환경 변수가 설정되어 있지 않습니다.")
        
        self.url = "https://gms.ssafy.io/gmsapi/api.openai.com/v1/embeddings"
        self.model = "text-embedding-3-small"
        self.headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}"
        }

    def _embed(self, text: str) -> List[float]:
        """단일 텍스트 임베딩 요청"""
        payload = {
            "model": self.model,
            "input": text
        }
        response = requests.post(self.url, json=payload, headers=self.headers, timeout=30)
        if response.status_code != 200:
            raise ValueError(
                f"GMS Embedding API 호출 실패 ({response.status_code}): {response.text}"
            )
        return response.json()["data"][0]["embedding"]

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        """여러 문서 임베딩 (순차 호출)"""
        return [self._embed(text) for text in texts]

    def embed_query(self, text: str) -> List[float]:
        """검색 쿼리 임베딩"""
        return self._embed(text)
