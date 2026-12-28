from langgraph.graph import END, StateGraph

from agents.citation_checker import citation_checker_node
from agents.insight_extractor import insight_extractor_node
from agents.paper_fetcher import paper_fetcher_node
from agents.refiner import refiner_node
from agents.report_generator import report_generator_node
from agents.web_searcher import web_searcher_node
from core.state import ResearchState


def _chain(*nodes):
    graph = StateGraph(ResearchState)
    for name, node in nodes:
        graph.add_node(name, node)
    names = [name for name, _ in nodes]
    graph.set_entry_point(names[0])
    for here, after in zip(names, names[1:] + [END]):
        graph.add_edge(here, after)
    return graph.compile()


research_graph = _chain(
    ("web_searcher", web_searcher_node),
    ("paper_fetcher", paper_fetcher_node),
    ("insight_extractor", insight_extractor_node),
    ("report_generator", report_generator_node),
    ("citation_checker", citation_checker_node),
)

refine_graph = _chain(
    ("refiner", refiner_node),
    ("citation_checker", citation_checker_node),
)
