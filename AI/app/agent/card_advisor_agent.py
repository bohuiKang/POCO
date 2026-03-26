import json
import os
from dotenv import load_dotenv
load_dotenv()

from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
from langgraph.graph import StateGraph, END

from app.agent.state import AgentState
from app.agent.system_prompt import SYSTEM_PROMPT
from app.models.spending_profile import SpendingProfile
from app.models.card_candidate import CardCandidate
from app.services.card_ranker import rank_cards
from app.services.caution_generator import generate_cautions
from app.services.card_retriever import get_retriever

def analyze_node(state: AgentState) -> dict:
    """비즈니스 로직을 통해 카드들을 평가하고 순위를 매깁니다."""
    spending = SpendingProfile(**state["spending_profile"])
    cards = [CardCandidate(**c) for c in state["card_candidates"]]
    
    # 카드 평가 및 정렬
    ranked = rank_cards(spending, cards)
    
    # 각 카드별 주의사항 생성
    cautions_map = {}
    for card in cards:
        cautions_map[card.card_id] = generate_cautions(spending, card)
        
    # RAG 검색 (후보 카드의 상세 혜택 중 사용자의 주 소비 카테고리와 관련된 조항 추출)
    card_ids_for_search = [int(card.card_id) for card in cards if card.card_id.isdigit()]
    retrieved_context = get_retriever().retrieve_relevant_benefits(state["spending_profile"], card_ids_for_search, k=7)
        
    return {
        "ranked_cards": ranked, 
        "cautions_map": cautions_map, 
        "retrieved_context": retrieved_context,
        "retry_count": 0
    }

def advise_node(state: AgentState) -> dict:
    """LLM을 호출하여 JSON 형태의 제안서를 생성합니다."""
    import os
    # LLM 초기화 (temperature=0 으로 두어 응답의 일관성 보장)
    llm = ChatOpenAI(
        model="gpt-4o",
        temperature=0,
        base_url="https://gms.ssafy.io/gmsapi/api.openai.com/v1",
        api_key=os.environ.get("GMS_KEY", "")
    )
    
    # 프롬프트 구성 (시스템 프롬프트 + 문맥 정보)
    context_msg = f"""
    [분석된 컨텍스트 데이터]
    - 사용자 소비 프로파일: {json.dumps(state['spending_profile'], ensure_ascii=False)}
    - 카드 평가 및 순위 결과: {json.dumps(state['ranked_cards'], ensure_ascii=False, indent=2)}
    - 카드별 주의사항 진단: {json.dumps(state['cautions_map'], ensure_ascii=False, indent=2)}
    
    [RAG 기반 추천 카드 상세 혜택 검색 내용]
    {state.get('retrieved_context', '')}
    
    위 데이터를 비판적으로 활용하여 사용자에게 설명가능성이 높고 신뢰할 수 있는 추천 JSON을 생성해라. 특히 [RAG 기반 추천 카드 상세 혜택 검색 내용]을 참고하여 카드 혜택에 대해 더 생생하고 구체적이며 매운맛 팩폭을 곁들인 분석을 제공하라.
    마크다운 포맷(```json) 없이 첫 글자 {{ 로 시작하고 }} 로 끝나는 순수 JSON만 반환하라.
    만약 이전 시도에서 파싱 에러가 발생했다면(retry_count > 0), 반드시 엄격한 올바른 JSON 포맷을 지켜서 출력하라.
    """
    
    messages = [
        SystemMessage(content=SYSTEM_PROMPT),
        HumanMessage(content=context_msg)
    ]
    
    if state.get("error"):
        messages.append(HumanMessage(content=f"이전 출력에서 다음과 같은 파싱 에러가 발생했다: {state['error']}. 이번에는 완벽한 JSON을 구성하라."))
        
    response = llm.invoke(messages)
    
    # 응답물에 잔여 마크다운이 혹시 있다면 제거
    raw_text = response.content.strip()
    if raw_text.startswith("```json"):
        raw_text = raw_text[7:]
    if raw_text.endswith("```"):
        raw_text = raw_text[:-3]
    raw_text = raw_text.strip()
        
    return {"raw_response": raw_text}

def validate_node(state: AgentState) -> dict:
    """출력이 올바른 JSON 구조인지 검사합니다."""
    try:
        parsed = json.loads(state["raw_response"])
        # 여기서 추가적으로 Pydantic 모델 파싱 테스트도 가능 (SimulationResponse)
        # (생략: pydantic 파싱은 API 라우터 층에서 혹은 여기서 수행 가능)
        return {"parsed_json": parsed, "error": ""}
    except Exception as e:
        return {"error": str(e), "retry_count": state.get("retry_count", 0) + 1}

def should_retry(state: AgentState) -> str:
    """파싱 실패 시 3회까지만 재시도"""
    if state.get("error") and state.get("retry_count", 0) < 3:
        return "advise"
    return END

# LangGraph 워크플로우 빌드
workflow = StateGraph(AgentState)

workflow.add_node("analyze", analyze_node)
workflow.add_node("advise", advise_node)
workflow.add_node("validate", validate_node)

workflow.set_entry_point("analyze")
workflow.add_edge("analyze", "advise")
workflow.add_edge("advise", "validate")
workflow.add_conditional_edges(
    "validate",
    should_retry,
    {
        "advise": "advise",
        END: END
    }
)

app_agent = workflow.compile()
