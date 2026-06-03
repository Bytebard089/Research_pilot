from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
import os
import json
from core.state import ResearchState

llm = ChatGroq(
    api_key=os.getenv("GROQ_API_KEY"),
    model="llama-3.1-8b-instant",
    temperature=0.2
)

EXTRACT_SYSTEM = """You are an expert research analyst. Your job is to extract the most valuable insights from source content.

For each source, extract:
1. Key findings or main points (3-5 bullet points)
2. Important statistics or data points
3. Expert opinions or conclusions
4. Relevance to the research topic

Return ONLY valid JSON, no other text."""

def extract_insights_from_source(topic: str, source: dict) -> dict:
    content = source.get("content", "")[:4000]
    title = source.get("title", "")
    url = source.get("url", "")

    if not content or len(content) < 100:
        return {
            "title": title,
            "url": url,
            "key_points": [source.get("snippet", "No content available")],
            "statistics": [],
            "conclusion": "",
            "relevance_score": 3
        }

    messages = [
        SystemMessage(content=EXTRACT_SYSTEM),
        HumanMessage(content=f"""Research Topic: {topic}

Source Title: {title}
Source URL: {url}

Content:
{content}

Extract insights and return as JSON:
{{
    "title": "source title",
    "url": "source url",
    "key_points": ["point1", "point2", "point3"],
    "statistics": ["stat1", "stat2"],
    "conclusion": "main takeaway",
    "relevance_score": 8
}}""")
    ]

    try:
        response = llm.invoke(messages)
        content_str = response.content.strip()
        if "```" in content_str:
            content_str = content_str.split("```")[1].replace("json", "").strip()
        insight = json.loads(content_str)
        insight["url"] = url
        insight["title"] = title
        return insight
    except Exception as e:
        print(f"[InsightExtractor] Parse error: {e}")
        return {
            "title": title,
            "url": url,
            "key_points": [content[:300]],
            "statistics": [],
            "conclusion": "",
            "relevance_score": 5
        }

def insight_extractor_node(state: ResearchState) -> ResearchState:
    print(f"[InsightExtractor] Extracting insights from {len(state['fetched_content'])} sources")

    insights = []
    for i, source in enumerate(state["fetched_content"]):
        print(f"[InsightExtractor] Processing source {i+1}/{len(state['fetched_content'])}: {source.get('title', '')[:50]}")
        insight = extract_insights_from_source(state["topic"], source)
        insights.append(insight)

    insights.sort(key=lambda x: x.get("relevance_score", 0), reverse=True)

    print(f"[InsightExtractor] Extracted {len(insights)} insights")

    from core.memory import memory_manager
    memory_manager.store_insights(state["session_id"], insights)

    trace = list(state.get("trace", []))
    trace.append({
        "step": "insight_extractor",
        "summary": f"Extracted {len(insights)} insights from fetched sources."
    })

    return {
        **state,
        "insights": insights,
        "status": "insights_extracted",
        "trace": trace
    }
