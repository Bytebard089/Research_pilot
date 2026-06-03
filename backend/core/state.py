from pydantic import BaseModel
from typing import Optional, List, TypedDict, Annotated
import operator

class ResearchState(TypedDict):
    topic: str
    search_queries: List[str]
    search_results: List[dict]
    fetched_content: List[dict]
    insights: List[dict]
    report: str
    feedback: Optional[str]
    refined_report: Optional[str]
    session_id: str
    iteration: int
    status: str
    error: Optional[str]
    trace: List[dict]

class ResearchRequest(BaseModel):
    topic: str
    session_id: Optional[str] = None
    depth: Optional[str] = "standard"  # standard or deep

class FeedbackRequest(BaseModel):
    session_id: str
    feedback: str

class ResearchResponse(BaseModel):
    session_id: str
    status: str
    report: Optional[str] = None
    refined_report: Optional[str] = None
    sources: Optional[List[dict]] = None
    trace: Optional[List[dict]] = None
    error: Optional[str] = None
