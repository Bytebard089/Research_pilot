import json
import os
import threading
from typing import Iterator

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

load_dotenv()

from core.errors import ResearchError
from core.graph import refine_graph, research_graph
from core.limits import DailyLimit, from_env
from core.state import FeedbackRequest, ResearchRequest

app = FastAPI(title="ResearchPilot API", version="2.0.0")

origins = {os.getenv("FRONTEND_URL", "http://localhost:5173"), "http://localhost:5173", "http://127.0.0.1:5173"}
origins |= {o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()}

app.add_middleware(
    CORSMiddleware,
    allow_origins=sorted(origins),
    allow_origin_regex=r"https://research-pilot-[a-z0-9-]+\.vercel\.app",
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

runs = DailyLimit(from_env("RUNS_PER_DAY", 10), from_env("RUNS_PER_VISITOR", 3), "reports")
revisions = DailyLimit(from_env("REVISIONS_PER_DAY", 20), from_env("REVISIONS_PER_VISITOR", 6), "revisions")
# One run at a time: a second one could push a 512 MB server out of memory.
working = threading.Semaphore(1)


def visitor(request: Request) -> str:
    # Render sits behind Cloudflare, which sets this header itself and overwrites a forged one.
    if os.getenv("RENDER") and request.headers.get("cf-connecting-ip"):
        return request.headers["cf-connecting-ip"]
    return request.client.host if request.client else "unknown"


def line(event: dict) -> str:
    return json.dumps(event, ensure_ascii=False) + "\n"


def events(graph, state: dict, limit: DailyLimit, who: str) -> Iterator[str]:
    """Run a graph and send one JSON line per event as it happens."""
    # Taken here, not in the endpoint: if the visitor leaves before the stream starts,
    # nothing would ever give the lock back.
    if not working.acquire(blocking=False):
        yield line({"type": "error", "message": "Someone else's report is being written right now. Please try again in a minute."})
        return
    try:
        limit.take(who)
        final = state
        for mode, data in graph.stream(state, stream_mode=["custom", "values"]):
            if mode == "custom":
                yield line(data)
            else:
                final = data
        result = {"type": "result", "report": final["report"]}
        if final.get("sources"):
            result["sources"] = final["sources"]
            result["passages"] = [
                {k: p[k] for k in ("id", "source", "title", "text", "before", "after")} for p in final["passages"]
            ]
        yield line(result)
    except ResearchError as error:
        yield line({"type": "error", "message": str(error)})
    except Exception as error:
        print(f"[API] {type(error).__name__}: {error}")
        yield line({"type": "error", "message": "Something went wrong on the server. Please try again."})
    finally:
        working.release()


def stream(graph, state: dict, limit: DailyLimit, who: str) -> StreamingResponse:
    return StreamingResponse(
        events(graph, state, limit, who),
        media_type="application/x-ndjson",
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )


@app.get("/")
def root():
    return {"status": "ResearchPilot API running", "version": app.version}


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "ready": bool(os.getenv("GROQ_API_KEY") and os.getenv("TAVILY_API_KEY")),
        "reports_left_today": runs.left(),
    }


@app.post("/api/research")
def research(body: ResearchRequest, request: Request):
    return stream(research_graph, {"topic": " ".join(body.topic.split())}, runs, visitor(request))


@app.post("/api/feedback")
def feedback(body: FeedbackRequest, request: Request):
    state = body.model_dump()
    return stream(refine_graph, state, revisions, visitor(request))


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
