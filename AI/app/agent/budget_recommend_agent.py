import json
import os
from dotenv import load_dotenv
load_dotenv()

from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
from langgraph.graph import StateGraph, END

from app.agent.budget_recommend_state import BudgetRecommendState
from app.agent.budget_recommend_prompt import BUDGET_RECOMMEND_SYSTEM_PROMPT


def generate_budget_recommend_node(state: BudgetRecommendState) -> dict:
    """LLM을 호출하여 카테고리별 예산 추천 JSON을 생성합니다."""
    # temperature=0.2: 완전 결정론적(0.0)보다 약간의 유연성을 허용하여
    # 다양한 소비 패턴에 맞는 자연스러운 추천 이유를 생성
    llm = ChatOpenAI(
        model="gpt-4o",
        temperature=0.2,
        base_url="https://gms.ssafy.io/gmsapi/api.openai.com/v1",
        api_key=os.environ.get("GMS_KEY", "")
    )

    context_msg = f"""
[입력 데이터]
{json.dumps(state["feature_json"], ensure_ascii=False, indent=2)}

위 데이터를 분석하여 카테고리별 예산 추천 결과를 JSON 형식으로 반환하라.
반드시 total_recommended가 total_budget({state["feature_json"].get("total_budget", 0):,}원)을 초과하지 않도록 하라.
마크다운 포맷(```json) 없이 첫 글자 {{ 로 시작하고 }} 로 끝나는 순수 JSON만 반환하라.
"""

    messages = [
        SystemMessage(content=BUDGET_RECOMMEND_SYSTEM_PROMPT),
        HumanMessage(content=context_msg),
    ]

    if state.get("error"):
        messages.append(
            HumanMessage(
                content=(
                    f"이전 출력에서 다음 파싱 에러가 발생했다: {state['error']}. "
                    "이번에는 완벽한 JSON 구조를 반환하라. "
                    "특히 total_recommended가 total_budget을 초과하지 않도록 확인하라."
                )
            )
        )

    response = llm.invoke(messages)

    raw_text = response.content.strip()
    # 잔여 마크다운 제거 (보험)
    if raw_text.startswith("```json"):
        raw_text = raw_text[7:]
    if raw_text.startswith("```"):
        raw_text = raw_text[3:]
    if raw_text.endswith("```"):
        raw_text = raw_text[:-3]
    raw_text = raw_text.strip()

    return {"raw_response": raw_text}


def validate_json_node(state: BudgetRecommendState) -> dict:
    """출력이 유효한 JSON이고 비즈니스 규칙을 만족하는지 검증합니다."""
    try:
        parsed = json.loads(state["raw_response"])

        # 필수 필드 존재 여부 확인
<<<<<<< HEAD
        required_keys = {"recommended_budgets"}
=======
        required_keys = {"recommended_budgets", "total_recommended", "unallocated_amount", "summary", "key_changes"}
>>>>>>> cffcf6dc576de0528dbf05926d521c1a315dabfd
        missing = required_keys - set(parsed.keys())
        if missing:
            raise ValueError(f"필수 필드 누락: {missing}")

        # 총 예산 초과 여부 확인
        total_budget = state["feature_json"].get("total_budget", 0)
<<<<<<< HEAD
        total_recommended = sum(item.get("recommended_amount", 0) for item in parsed.get("recommended_budgets", []))
        if total_recommended > total_budget:
            raise ValueError(
                f"추천 총합({total_recommended:,})이 "
=======
        if parsed["total_recommended"] > total_budget:
            raise ValueError(
                f"total_recommended({parsed['total_recommended']:,})이 "
>>>>>>> cffcf6dc576de0528dbf05926d521c1a315dabfd
                f"total_budget({total_budget:,})을 초과합니다."
            )

        return {"parsed_json": parsed, "error": ""}

    except Exception as e:
        return {
            "error": str(e),
            "retry_count": state.get("retry_count", 0) + 1,
        }


def check_retry(state: BudgetRecommendState) -> str:
    """파싱/검증 실패 시 최대 3회까지 재시도"""
    if state.get("error") and state.get("retry_count", 0) < 3:
        return "generate"
    return END


# LangGraph 워크플로우 빌드
budget_recommend_workflow = StateGraph(BudgetRecommendState)

budget_recommend_workflow.add_node("generate", generate_budget_recommend_node)
budget_recommend_workflow.add_node("validate", validate_json_node)

budget_recommend_workflow.set_entry_point("generate")
budget_recommend_workflow.add_edge("generate", "validate")
budget_recommend_workflow.add_conditional_edges(
    "validate",
    check_retry,
    {
        "generate": "generate",
        END: END,
    },
)

budget_recommend_agent = budget_recommend_workflow.compile()
