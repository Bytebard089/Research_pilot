from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
import os
import uuid
import json
import asyncio
from typing import Dict
from datetime import datetime

load_dotenv()

from core.state import ResearchRequest, FeedbackRequest, ResearchResponse, ResearchState
from core.graph import research_graph, refine_graph
from core.memory import memory_manager

app = FastAPI(title="ResearchPilot API", version="1.0.0")

# Configure CORS origins
origins = [
    os.getenv("FRONTEND_URL", "http://localhost:5173"),
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
]
allowed_origins_env = os.getenv("ALLOWED_ORIGINS")
if allowed_origins_env:
    origins.extend([o.strip() for o in allowed_origins_env.split(",") if o.strip()])

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory session store
sessions: Dict[str, ResearchState] = {}

@app.get("/")
def root():
    return {"status": "ResearchPilot API running", "version": "1.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.post("/api/research", response_model=ResearchResponse)
async def start_research(request: ResearchRequest):
    session_id = request.session_id or str(uuid.uuid4())

    initial_state: ResearchState = {
        "topic": request.topic,
        "search_queries": [],
        "search_results": [],
        "fetched_content": [],
        "insights": [],
        "report": "",
        "feedback": None,
        "refined_report": None,
        "session_id": session_id,
        "iteration": 0,
        "status": "starting",
        "error": None,
        "trace": []
    }

    sessions[session_id] = initial_state

    try:
        print(f"[API] Starting research for: {request.topic}")
        result = research_graph.invoke(initial_state)
        sessions[session_id] = result

        sources = [
            {"title": s.get("title", ""), "url": s.get("url", "")}
            for s in result.get("fetched_content", [])[:10]
        ]

        return ResearchResponse(
            session_id=session_id,
            status="completed",
            report=result.get("report", ""),
            sources=sources,
            trace=result.get("trace", [])
        )
    except Exception as e:
        print(f"[API] Research error: {e}")
        sessions[session_id]["status"] = "error"
        sessions[session_id]["error"] = str(e)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/feedback", response_model=ResearchResponse)
async def submit_feedback(request: FeedbackRequest):
    if request.session_id not in sessions:
        restored = memory_manager.get_session_by_id(request.session_id)
        if not restored:
            raise HTTPException(status_code=404, detail="Session not found")
        
        # Load stored insights for context
        insights = memory_manager.get_insights_by_session(request.session_id)
        
        sessions[request.session_id] = {
            "topic": restored.get("topic", ""),
            "search_queries": [],
            "search_results": [],
            "fetched_content": [],
            "insights": insights,
            "report": restored.get("report", ""),
            "feedback": None,
            "refined_report": None,
            "session_id": request.session_id,
            "iteration": 0,
            "status": "restored",
            "error": None,
            "trace": []
        }

    session = sessions[request.session_id]

    if not session.get("report"):
        raise HTTPException(status_code=400, detail="No report to refine yet")

    session["feedback"] = request.feedback

    try:
        print(f"[API] Refining report for session: {request.session_id}")
        result = refine_graph.invoke(session)
        sessions[request.session_id] = result

        sources = [
            {"title": s.get("title", ""), "url": s.get("url", "")}
            for s in result.get("fetched_content", [])[:10]
        ]

        return ResearchResponse(
            session_id=request.session_id,
            status="refined",
            report=result.get("report", ""),
            refined_report=result.get("refined_report", ""),
            sources=sources,
            trace=result.get("trace", [])
        )
    except Exception as e:
        print(f"[API] Refinement error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/session/{session_id}")
def get_session(session_id: str):
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    session = sessions[session_id]
    return {
        "session_id": session_id,
        "topic": session.get("topic", ""),
        "status": session.get("status", ""),
        "has_report": bool(session.get("report")),
        "has_refined_report": bool(session.get("refined_report")),
        "iteration": session.get("iteration", 0),
        "sources_count": len(session.get("fetched_content", []))
    }

@app.get("/api/sessions/history")
def get_history():
    try:
        sessions_list = memory_manager.get_all_sessions()
        return {"sessions": sessions_list}
    except Exception as e:
        return {"sessions": [], "error": str(e)}

@app.get("/api/download/{session_id}")
def download_report(session_id: str, refined: bool = False):
    if session_id not in sessions:
        hist_sessions = memory_manager.get_all_sessions()
        session_data = next((s for s in hist_sessions if s["session_id"] == session_id), None)
        if not session_data:
            raise HTTPException(status_code=404, detail="Session not found")
        report_content = session_data.get("preview", "Report not available")
        topic = session_data.get("topic", "research")
    else:
        session = sessions[session_id]
        if refined and session.get("refined_report"):
            report_content = session["refined_report"]
        else:
            report_content = session.get("report", "")
        topic = session.get("topic", "research")

    if not report_content:
        raise HTTPException(status_code=404, detail="Report not found")

    filename = f"researchpilot_{topic[:30].replace(' ', '_')}.md"

    return StreamingResponse(
        iter([report_content]),
        media_type="text/markdown",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
