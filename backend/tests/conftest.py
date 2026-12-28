"""Stand-ins for Groq, Tavily and the web, so the tests need no keys or network."""
import json
import time

import pytest

import agents.paper_fetcher as fetcher
import agents.web_searcher as searcher
import core.llm as llm
import core.memory as memory
import main
from core.limits import DailyLimit

PAGE = (
    "The Golden Record carries greetings in 55 languages. It also holds 90 minutes of music. "
    "The disc is made of gold-plated copper and is 30 centimeters wide. "
) * 6


class FakeModel:
    """Answers each step by the schema it asks for. Put an exception in `fail` to break a step."""

    def __init__(self):
        self.fail, self.calls = {}, []

    def __call__(self, system, user, schema, max_tokens):
        name = schema.__name__
        self.calls.append((name, user))
        if self.fail.get(name):
            raise self.fail[name]
        return json.dumps({
            "SearchPlan": {"queries": ["golden record", "voyager music", "record languages"]},
            "Findings": {"findings": [
                {"passage": 1, "finding": "55 languages", "relevance": 9},
                {"passage": 2, "finding": "an advert", "relevance": 1},
                {"passage": 99, "finding": "not a real passage", "relevance": 9},
            ]},
            "Draft": {"title": "The Golden Record", "sections": [{"heading": "In short", "sentences": [
                {"text": "It carries greetings in 55 languages.", "passages": [1, 99]},
                {"text": "It holds 180 minutes of music.", "passages": [1]},
                {"text": "The passages don't say who chose the music.", "passages": []},
            ]}]},
            "Verdicts": {"verdicts": [
                {"sentence": 1, "verdict": "supported", "reason": "States 55 languages."},
                {"sentence": 2, "verdict": "supported", "reason": "Mentions music."},
            ]},
        }[name])


real_sleep = time.sleep


@pytest.fixture
def model(monkeypatch):
    fake = FakeModel()
    monkeypatch.setattr(llm, "_call", fake)
    # A real but tiny pause: events sent just before a step fails need a moment to go out.
    monkeypatch.setattr(llm.time, "sleep", lambda s: real_sleep(0.05))
    monkeypatch.setattr(searcher, "search", lambda q: [
        {"title": f"Page {n}", "url": f"https://example.org/{n}", "content": PAGE[:300], "score": 1 - n / 10}
        for n in range(4)
    ])
    monkeypatch.setattr(fetcher, "read_page", lambda url: PAGE)
    # One number per text is enough for Chroma to rank; the real model is tested separately.
    monkeypatch.setattr(memory, "embed", lambda texts: [[1.0, len(t) / 1000] for t in texts])
    monkeypatch.setattr(main, "runs", DailyLimit(10, 3, "reports"))
    monkeypatch.setattr(main, "revisions", DailyLimit(20, 6, "revisions"))
    return fake
