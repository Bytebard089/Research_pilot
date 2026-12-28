from typing import List, Literal, Optional, TypedDict

from pydantic import BaseModel, ConfigDict, Field, model_validator


class Strict(BaseModel):
    # Groq's strict JSON mode needs every field required and no extra fields.
    model_config = ConfigDict(extra="forbid")


# What the model must return at each step

class SearchPlan(Strict):
    queries: List[str]


class Finding(Strict):
    passage: int
    finding: str
    relevance: int


class Findings(Strict):
    findings: List[Finding]


class DraftSentence(Strict):
    text: str
    passages: List[int]


class DraftSection(Strict):
    heading: str
    sentences: List[DraftSentence]


class Draft(Strict):
    title: str
    sections: List[DraftSection]


class Verdict(Strict):
    sentence: int
    verdict: Literal["supported", "partly", "unsupported"]
    reason: str


class Verdicts(Strict):
    verdicts: List[Verdict]


# What the API sends and receives

Status = Literal["supported", "partly", "unsupported", "uncited", "unchecked"]


class Source(BaseModel):
    id: int
    title: str = Field(max_length=300)
    url: str = Field(max_length=2000)


class Passage(BaseModel):
    id: int
    source: int
    title: str = Field(default="", max_length=300)
    text: str = Field(max_length=1200)
    before: str = Field(default="", max_length=1200)
    after: str = Field(default="", max_length=1200)


class Sentence(BaseModel):
    text: str = Field(max_length=1000)
    passages: List[int] = Field(default_factory=list, max_length=8)
    status: Status = "unchecked"
    reason: str = Field(default="", max_length=500)


class Section(BaseModel):
    heading: str = Field(max_length=200)
    sentences: List[Sentence] = Field(max_length=30)


class Report(BaseModel):
    title: str = Field(max_length=300)
    sections: List[Section] = Field(max_length=10)


class ResearchRequest(BaseModel):
    topic: str = Field(min_length=3, max_length=200)


class FeedbackRequest(BaseModel):
    topic: str = Field(min_length=3, max_length=200)
    feedback: str = Field(min_length=3, max_length=500)
    report: Report
    passages: List[Passage] = Field(min_length=1, max_length=16)

    @model_validator(mode="after")
    def fits_the_model(self):
        size = sum(len(s.text) for section in self.report.sections for s in section.sentences)
        if not 0 < size <= 12_000:
            raise ValueError("The report is empty or too long to revise.")
        return self


class ResearchState(TypedDict, total=False):
    topic: str
    queries: List[str]
    results: List[dict]
    documents: List[dict]
    sources: List[dict]
    passages: List[dict]
    report: dict
    feedback: Optional[str]
