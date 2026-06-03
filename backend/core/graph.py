from langgraph.graph import StateGraph, END
from core.state import ResearchState
from agents.web_searcher import web_searcher_node
from agents.paper_fetcher import paper_fetcher_node
from agents.insight_extractor import insight_extractor_node
from agents.report_generator import report_generator_node
from agents.refiner import refiner_node

def should_refine(state: ResearchState) -> str:
    if state.get("feedback") and state.get("report"):
        return "refine"
    return END

def build_research_graph():
    graph = StateGraph(ResearchState)

    # Add nodes
    graph.add_node("web_searcher", web_searcher_node)
    graph.add_node("paper_fetcher", paper_fetcher_node)
    graph.add_node("insight_extractor", insight_extractor_node)
    graph.add_node("report_generator", report_generator_node)

    # Define edges
    graph.set_entry_point("web_searcher")
    graph.add_edge("web_searcher", "paper_fetcher")
    graph.add_edge("paper_fetcher", "insight_extractor")
    graph.add_edge("insight_extractor", "report_generator")
    graph.add_edge("report_generator", END)

    return graph.compile()

def build_refine_graph():
    graph = StateGraph(ResearchState)
    graph.add_node("refiner", refiner_node)
    graph.set_entry_point("refiner")
    graph.add_edge("refiner", END)
    return graph.compile()

research_graph = build_research_graph()
refine_graph = build_refine_graph()
