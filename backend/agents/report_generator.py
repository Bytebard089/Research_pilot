from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
import os
from datetime import datetime
from core.state import ResearchState

llm = ChatGroq(
    api_key=os.getenv("GROQ_API_KEY"),
    model="llama-3.1-8b-instant",
    temperature=0.4
)

REPORT_SYSTEM = """You are an expert research report writer. Generate comprehensive, well-structured research reports in Markdown format.

Your reports should be:
- Clear and academically rigorous
- Well-organized with proper headings
- Include citations with source URLs
- Highlight key findings prominently
- Include a summary, main sections, and conclusions
- Be thorough but concise"""

def format_insights_for_prompt(insights: list) -> str:
    formatted = ""
    for i, insight in enumerate(insights[:8]):
        formatted += f"\n### Source {i+1}: {insight.get('title', 'Unknown')}\n"
        formatted += f"URL: {insight.get('url', '')}\n"
        formatted += f"Key Points:\n"
        for point in insight.get("key_points", []):
            formatted += f"- {point}\n"
        if insight.get("statistics"):
            formatted += f"Statistics:\n"
            for stat in insight.get("statistics", []):
                formatted += f"- {stat}\n"
        if insight.get("conclusion"):
            formatted += f"Conclusion: {insight.get('conclusion')}\n"
    return formatted

def report_generator_node(state: ResearchState) -> ResearchState:
    print(f"[ReportGenerator] Generating report for: {state['topic']}")

    focus_note = ""
    lowered = state["topic"].lower()
    if "transformer" in lowered and not any(term in lowered for term in ["electrical", "power", "voltage", "grid", "substation", "energy"]):
        focus_note = "Focus on the AI transformer architecture from 'Attention Is All You Need', not electrical transformers."

    insights_text = format_insights_for_prompt(state["insights"])
    related_context = ""

    try:
        from core.memory import memory_manager
        related = memory_manager.get_related_sessions(state["topic"])
        if related:
            related_context = f"\n\nRelated previous research:\n"
            for r in related[:2]:
                related_context += f"- {r['topic']}: {r['summary'][:200]}\n"
    except:
        pass

    messages = [
        SystemMessage(content=REPORT_SYSTEM),
        HumanMessage(content=f"""Generate a comprehensive research report on: "{state['topic']}"

    {focus_note}

Based on these extracted insights:
{insights_text}
{related_context}

Generate a well-structured Markdown report with:
1. # Title
2. ## Executive Summary (2-3 paragraphs)
3. ## Key Findings (bullet points with citations)
4. ## Detailed Analysis (3-4 subsections)
5. ## Statistics & Data Points
6. ## Expert Opinions & Conclusions
7. ## Research Gaps & Future Directions
8. ## References (numbered list with URLs)

Date: {datetime.now().strftime("%B %d, %Y")}
Make it thorough, insightful, and professionally formatted.""")
    ]

    try:
        response = llm.invoke(messages)
        report = response.content
        print(f"[ReportGenerator] Report generated ({len(report)} chars)")
    except Exception as e:
        print(f"[ReportGenerator] Error: {e}")
        report = f"# Research Report: {state['topic']}\n\nError generating report: {str(e)}"

    from core.memory import memory_manager
    memory_manager.store_session(state["session_id"], state["topic"], report)

    trace = list(state.get("trace", []))
    trace.append({
        "step": "report_generator",
        "summary": f"Generated report with {len(report)} characters."
    })

    return {
        **state,
        "report": report,
        "status": "report_generated",
        "trace": trace
    }
