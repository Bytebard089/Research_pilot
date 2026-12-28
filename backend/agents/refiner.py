from langgraph.types import StreamWriter

from agents.insight_extractor import format_passages
from agents.report_generator import RULES, to_report
from core.llm import ask
from core.state import Draft, ResearchState

SYSTEM = f"""You revise a research report the way the reader asks.
Change what the request needs and keep the rest. If the passages can't answer the request, say so in the report.
{RULES}"""


def as_text(report: dict) -> str:
    lines = [report["title"]]
    for section in report["sections"]:
        lines.append(f"\n{section['heading']}")
        lines += [f"- {s['text']} (passages {s['passages']})" for s in section["sentences"]]
    return "\n".join(lines)


def refiner_node(state: ResearchState, writer: StreamWriter) -> dict:
    writer({"type": "step", "step": "write"})
    draft = ask(
        SYSTEM,
        f"Topic: {state['topic']}\n\nThe reader's request: {state['feedback']}\n\n"
        f"Current report:\n{as_text(state['report'])}\n\n{format_passages(state['passages'])}",
        Draft,
        2000,
        lambda s: writer({"type": "wait", "seconds": s}),
    )
    return {"report": to_report(draft, {p["id"] for p in state["passages"]})}
