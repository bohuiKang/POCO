import json
import os
from dotenv import load_dotenv
load_dotenv()

from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
from langgraph.graph import StateGraph, END

from app.agent.monthly_report_state import MonthlyReportState
from app.agent.monthly_report_prompt import MONTHLY_REPORT_SYSTEM_PROMPT

def generate_report_node(state: MonthlyReportState) -> dict:
    """LLM을 호출하여 JSON 형태의 리포트를 생성합니다."""
    import os
    # LLM 초기화 (temperature=0.0 으로 두어 응답의 일관성 보장)
    llm = ChatOpenAI(
        model="gpt-4o",
        temperature=0.0,
        base_url="https://gms.ssafy.io/gmsapi/api.openai.com/v1",
        api_key=os.environ.get("GMS_KEY", "")
    )
    
    # 프롬프트 구성 (시스템 프롬프트 + 문맥 정보)
    context_msg = f"""
    [입력 데이터 - Feature JSON]
    {json.dumps(state["feature_json"], ensure_ascii=False, indent=2)}
    
    위 데이터를 활용하여 사용자 친화적인 설명과 분석이 담긴 JSON을 생성해라.
    마크다운 포맷(```json) 없이 첫 글자 {{ 로 시작하고 }} 로 끝나는 순수 JSON만 반환하라.
    """
    
    messages = [
        SystemMessage(content=MONTHLY_REPORT_SYSTEM_PROMPT),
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

def validate_json_node(state: MonthlyReportState) -> dict:
    """출력이 올바른 JSON 구조인지 검사합니다."""
    try:
        parsed = json.loads(state["raw_response"])
        return {"parsed_json": parsed, "error": ""}
    except Exception as e:
        return {"error": str(e), "retry_count": state.get("retry_count", 0) + 1}

def check_retry(state: MonthlyReportState) -> str:
    """파싱 실패 시 3회까지만 재시도"""
    if state.get("error") and state.get("retry_count", 0) < 3:
        return "generate"
    return END

# LangGraph 워크플로우 빌드
monthly_report_workflow = StateGraph(MonthlyReportState)

monthly_report_workflow.add_node("generate", generate_report_node)
monthly_report_workflow.add_node("validate", validate_json_node)

monthly_report_workflow.set_entry_point("generate")
monthly_report_workflow.add_edge("generate", "validate")
monthly_report_workflow.add_conditional_edges(
    "validate",
    check_retry,
    {
        "generate": "generate",
        END: END
    }
)

monthly_report_agent = monthly_report_workflow.compile()
