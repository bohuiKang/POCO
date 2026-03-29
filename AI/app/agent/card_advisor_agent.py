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
from app.services.card_db_validator import validate_card_exists, validate_card_name

def filter_node(state: AgentState) -> dict:
    """RAG를 활용하여 수많은 카드 후보 중 사용자의 소비 패턴과 가장 연관성 높은 카드를 선별합니다."""
    spending = state["spending_profile"]
    candidates = state["card_candidates"]
    
    candidate_ids = [int(str(c.get("card_id"))) for c in candidates if str(c.get("card_id")).isdigit()]
    
    # RAG 검색으로 상위 15개 카드 ID 선별
    top_ids = get_retriever().retrieve_top_card_ids(spending, candidate_ids, top_n=15)
    top_ids_str = {str(cid) for cid in top_ids}
    
    filtered_candidates = [c for c in candidates if str(c.get("card_id")) in top_ids_str]
    
    if not filtered_candidates:
        filtered_candidates = candidates
        
    return {"card_candidates": filtered_candidates}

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
    """출력이 올바른 JSON 구조이고, 비즈니스 규칙 및 실제 카드 DB와 일치하는지 검증합니다."""
    try:
        parsed = json.loads(state["raw_response"])

        # 1. 최상위 필수 필드 존재 여부 확인
        required_keys = {"summary", "recommended_card", "reasons", "comparison", "cautions", "next_actions"}
        missing = required_keys - set(parsed.keys())
        if missing:
            raise ValueError(f"필수 필드 누락: {missing}")

        # 2. recommended_card 내부 필드 검증
        card = parsed.get("recommended_card", {})
        for field in ["card_id", "card_name", "expected_benefit", "monthly_limit"]:
            if field not in card:
                raise ValueError(f"recommended_card.{field} 필드 누락")

        # 3. 숫자 타입 검증
        if not isinstance(card.get("expected_benefit"), (int, float)):
            raise ValueError(f"recommended_card.expected_benefit이 숫자가 아님: {card.get('expected_benefit')}")
        if not isinstance(card.get("monthly_limit"), (int, float)):
            raise ValueError(f"recommended_card.monthly_limit이 숫자가 아님: {card.get('monthly_limit')}")

        # 4. 리스트 필드가 비어있지 않은지 확인
        if not parsed.get("reasons"):
            raise ValueError("reasons가 비어 있음 — 추천 이유가 최소 1개는 있어야 함")

        # 5. 후보 카드 목록 교차 검증 (analyze_node에서 계산한 ranked_cards 기준)
        valid_card_ids = {str(c["card_id"]) for c in state.get("ranked_cards", [])}
        recommended_id = str(card.get("card_id"))
        if valid_card_ids and recommended_id not in valid_card_ids:
            raise ValueError(
                f"추천 카드 ID({recommended_id})가 후보 카드 목록에 없음 — LLM 환각 의심. "
                f"유효한 ID 목록: {valid_card_ids}"
            )

        # 6. [DB 검증] recommended_card — 실제 카드 DB에 존재·ACTIVE 상태·이름 일치 여부 확인
        db_exist_err = validate_card_exists(recommended_id)
        if db_exist_err:
            raise ValueError(f"[DB 검증] recommended_card: {db_exist_err}")
        
        db_name_err = validate_card_name(recommended_id, card.get("card_name", ""))
        if db_name_err:
            raise ValueError(f"[DB 검증] recommended_card: {db_name_err}")

        # 7. comparison 배열의 카드 ID도 교차 검증 + DB 검증
        for comp in parsed.get("comparison", []):
            comp_id = str(comp.get("card_id"))
            if valid_card_ids and comp_id not in valid_card_ids:
                raise ValueError(
                    f"comparison 카드 ID({comp_id})가 후보 카드 목록에 없음 — LLM 환각 의심"
                )
            comp_db_err = validate_card_exists(comp_id)
            if comp_db_err:
                raise ValueError(f"[DB 검증] comparison 카드: {comp_db_err}")
            
            comp_name_err = validate_card_name(comp_id, comp.get("card_name", ""))
            if comp_name_err:
                raise ValueError(f"[DB 검증] comparison 카드: {comp_name_err}")

        # 8. [수치 검증] expected_benefit이 입력값과 10% 이상 차이나면 환각으로 간주
        input_benefits = {
            str(c["card_id"]): c.get("expected_benefit")
            for c in state.get("ranked_cards", [])
            if c.get("expected_benefit") is not None
        }
        returned_benefit = card.get("expected_benefit")
        input_benefit = input_benefits.get(recommended_id)
        if input_benefit is not None and input_benefit > 0:
            diff_rate = abs(returned_benefit - input_benefit) / input_benefit
            if diff_rate > 0.1:
                raise ValueError(
                    f"[수치 검증] recommended_card.expected_benefit 불일치 — "
                    f"입력값: {input_benefit:,}원, LLM 반환값: {returned_benefit:,}원 "
                    f"(차이: {diff_rate * 100:.1f}%) — LLM이 수치를 임의 변경한 것으로 의심"
                )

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

workflow.add_node("filter", filter_node)
workflow.add_node("analyze", analyze_node)
workflow.add_node("advise", advise_node)
workflow.add_node("validate", validate_node)

workflow.set_entry_point("filter")
workflow.add_edge("filter", "analyze")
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
