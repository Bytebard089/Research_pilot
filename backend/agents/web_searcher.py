import os
from datetime import datetime

from langgraph.types import StreamWriter
from tavily import TavilyClient

from core.errors import ResearchError
from core.llm import ask
from core.state import ResearchState, SearchPlan

QUERIES = 3
MAX_RESULTS = 10
# These need a login, so there is no page to read or check.
SKIP = ["instagram.com", "facebook.com", "x.com", "tiktok.com", "pinterest.com", "linkedin.com"]

SYSTEM = """You plan web searches for a research report.
Write 3 short, different search queries that together cover the topic: what it is, the evidence, and the disagreements or limits.
Keep the topic's own meaning. If a word is ambiguous, use the meaning the rest of the topic points to."""


def search(query: str) -> list:
    client = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))
    found = client.search(query=query, max_results=5, search_depth="basic", exclude_domains=SKIP)
    return found.get("results", [])


def web_searcher_node(state: ResearchState, writer: StreamWriter) -> dict:
    writer({"type": "step", "step": "search"})
    plan = ask(
        SYSTEM,
        f"Today is {datetime.now():%d %B %Y}.\nTopic: {state['topic']}",
        SearchPlan,
        400,
        lambda s: writer({"type": "wait", "seconds": s}),
    )
    queries = [q.strip()[:200] for q in plan.queries if q.strip()][:QUERIES] or [state["topic"]]
    writer({"type": "queries", "queries": queries})

    found, failures = {}, 0
    for query in queries:
        try:
            for r in search(query):
                url = r.get("url", "")
                if url and (url not in found or r.get("score", 0) > found[url]["score"]):
                    found[url] = {
                        "title": (r.get("title") or url)[:300],
                        "url": url,
                        "snippet": r.get("content", ""),
                        "score": r.get("score", 0),
                    }
        except Exception as error:
            failures += 1
            print(f"[WebSearcher] {type(error).__name__}: {error}")

    if failures == len(queries):
        raise ResearchError("The web search service isn't responding. Please try again later.")
    if not found:
        raise ResearchError("The web search found nothing on that topic. Try wording it differently.")

    results = sorted(found.values(), key=lambda r: r["score"], reverse=True)[:MAX_RESULTS]
    writer({"type": "found", "count": len(results)})
    return {"queries": queries, "results": results}
