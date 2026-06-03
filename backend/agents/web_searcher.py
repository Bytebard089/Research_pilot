from tavily import TavilyClient
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
import os
import json
from core.state import ResearchState

_tavily = None
_llm = None

def get_clients():
    global _tavily
    global _llm
    if _tavily is None:
        _tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))
    if _llm is None:
        _llm = ChatGroq(
            api_key=os.getenv("GROQ_API_KEY"),
            model="llama-3.1-8b-instant",
            temperature=0.3
        )
    return _tavily, _llm

def is_ai_transformer_topic(topic: str) -> bool:
    lowered = topic.lower()
    if "transformer" not in lowered:
        return False
    electrical_markers = ["electrical", "power", "voltage", "grid", "substation", "energy"]
    if any(marker in lowered for marker in electrical_markers):
        return False
    return True

def generate_search_queries(topic: str, related_sessions: list) -> list:
    _, llm = get_clients()
    context = ""
    if related_sessions:
        context = f"\n\nPrevious related research found: {[s['topic'] for s in related_sessions]}. Generate queries that complement this existing knowledge."

    if is_ai_transformer_topic(topic):
        context += "\n\nInterpret 'transformers' as the NLP/AI transformer architecture from 'Attention Is All You Need', not electrical transformers."

    messages = [
        SystemMessage(content="You are a research query generator. Generate diverse, specific search queries that will find the most relevant and recent information on the given topic. Return ONLY a JSON array of strings, no other text."),
        HumanMessage(content=f"Generate 5 specific search queries for researching: '{topic}'{context}\n\nReturn format: [\"query1\", \"query2\", \"query3\", \"query4\", \"query5\"]")
    ]
    response = llm.invoke(messages)
    try:
        content = response.content.strip()
        if "```" in content:
            content = content.split("```")[1].replace("json", "").strip()
        queries = json.loads(content)
        return queries[:5]
    except:
        if is_ai_transformer_topic(topic):
            return [
                "attention is all you need transformer architecture",
                "transformer neural network self attention",
                "transformer encoder decoder architecture NLP",
                "multi head attention explanation",
                "positional encoding in transformers"
            ]
        return [
            f"{topic} overview",
            f"{topic} latest research 2024",
            f"{topic} key concepts",
            f"{topic} applications",
            f"{topic} challenges"
        ]

def web_searcher_node(state: ResearchState) -> ResearchState:
    print(f"[WebSearcher] Searching for: {state['topic']}")

    tavily, _ = get_clients()

    from core.memory import memory_manager
    related = memory_manager.get_related_sessions(state["topic"])
    queries = generate_search_queries(state["topic"], related)

    all_results = []
    seen_urls = set()

    for query in queries:
        try:
            results = tavily.search(
                query=query,
                max_results=4,
                search_depth="advanced",
                include_raw_content=False
            )
            for r in results.get("results", []):
                url = r.get("url", "")
                if url not in seen_urls:
                    seen_urls.add(url)
                    all_results.append({
                        "title": r.get("title", ""),
                        "url": url,
                        "content": r.get("content", ""),
                        "score": r.get("score", 0),
                        "query": query
                    })
        except Exception as e:
            print(f"[WebSearcher] Search error for '{query}': {e}")

    all_results.sort(key=lambda x: x.get("score", 0), reverse=True)
    top_results = all_results[:12]

    print(f"[WebSearcher] Found {len(top_results)} unique results")

    trace = list(state.get("trace", []))
    trace.append({
        "step": "web_searcher",
        "summary": f"Generated {len(queries)} queries and found {len(top_results)} sources."
    })

    return {
        **state,
        "search_queries": queries,
        "search_results": top_results,
        "status": "searching_complete",
        "trace": trace
    }
