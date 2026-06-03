from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
import os
from core.state import ResearchState

llm = ChatGroq(
    api_key=os.getenv("GROQ_API_KEY"),
    model="llama-3.1-8b-instant",
    temperature=0.3
)

REFINE_SYSTEM = """You are an expert research editor. Your job is to refine and improve research reports based on specific user feedback.

When refining:
- Address ALL feedback points explicitly
- Maintain the quality and structure of the original report
- Add new sections or expand existing ones as needed
- Ensure the refined report is better than the original
- Keep all valid citations and add new ones if needed"""

def refiner_node(state: ResearchState) -> ResearchState:
    print(f"[Refiner] Refining report based on feedback: {state.get('feedback', '')[:100]}")

    if not state.get("feedback"):
        trace = list(state.get("trace", []))
        trace.append({
            "step": "refiner",
            "summary": "No feedback provided; returned original report as refined."
        })
        return {**state, "refined_report": state["report"], "status": "refined", "trace": trace}

    insights_summary = ""
    for insight in state.get("insights", [])[:5]:
        insights_summary += f"- {insight.get('title', '')}: {', '.join(insight.get('key_points', [])[:2])}\n"

    messages = [
        SystemMessage(content=REFINE_SYSTEM),
        HumanMessage(content=f"""Original Report:
{state['report']}

User Feedback:
{state['feedback']}

Available Source Insights:
{insights_summary}

Please refine the report to address the feedback. Return the complete refined report in Markdown format.""")
    ]

    try:
        response = llm.invoke(messages)
        refined = response.content
        print(f"[Refiner] Refined report generated ({len(refined)} chars)")
    except Exception as e:
        print(f"[Refiner] Error: {e}")
        refined = state["report"]

    from core.memory import memory_manager
    memory_manager.store_session(
        f"{state['session_id']}_refined",
        f"{state['topic']} (refined)",
        refined
    )

    trace = list(state.get("trace", []))
    trace.append({
        "step": "refiner",
        "summary": f"Refined report with {len(refined)} characters."
    })

    return {
        **state,
        "refined_report": refined,
        "iteration": state.get("iteration", 0) + 1,
        "status": "refined",
        "trace": trace
    }
