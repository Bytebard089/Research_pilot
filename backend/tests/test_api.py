import json

import groq
import httpx
import pytest
from fastapi.testclient import TestClient

import agents.web_searcher as searcher
import main

client = TestClient(main.app)


def post(path, body):
    response = client.post(path, json=body)
    assert response.status_code == 200, response.text
    return [json.loads(line) for line in response.text.splitlines()]


def rate_limit(seconds):
    response = httpx.Response(429, headers={"retry-after": str(seconds)}, request=httpx.Request("POST", "http://x"))
    return groq.RateLimitError("busy", response=response, body=None)


def test_a_run_reports_real_steps_then_a_checked_report(model):
    events = post("/api/research", {"topic": "Voyager golden record"})
    assert [e["step"] for e in events if e["type"] == "step"] == ["search", "read", "pick", "write", "check"]
    result = events[-1]
    assert result["type"] == "result"
    sentences = result["report"]["sections"][0]["sentences"]
    assert [s["status"] for s in sentences] == ["supported", "partly", "uncited"]
    assert "180" in sentences[1]["reason"], "a wrong number is caught even when the model misses it"
    ids = {p["id"] for p in result["passages"]}
    assert ids == {1}, "irrelevant and invented passages are dropped"
    assert all(set(s["passages"]) <= ids for s in sentences)


@pytest.mark.parametrize("step", ["SearchPlan", "Findings", "Draft"])
def test_a_failed_step_is_an_error_and_never_a_report(model, step):
    model.fail[step] = groq.APIConnectionError(request=httpx.Request("POST", "http://x"))
    events = post("/api/research", {"topic": "Voyager"})
    assert events[-1]["type"] == "error"
    assert not any(e["type"] == "result" for e in events)


def test_when_the_check_fails_the_report_says_it_was_not_checked(model):
    model.fail["Verdicts"] = groq.APIConnectionError(request=httpx.Request("POST", "http://x"))
    sentences = post("/api/research", {"topic": "Voyager"})[-1]["report"]["sections"][0]["sentences"]
    assert [s["status"] for s in sentences] == ["unchecked", "partly", "uncited"]


def test_a_short_rate_limit_waits_and_a_daily_one_stops(model):
    model.fail["Draft"] = rate_limit(5)
    events = post("/api/research", {"topic": "Voyager"})
    assert {"type": "wait", "seconds": 6} in events, events
    assert "busy" in events[-1]["message"]
    model.fail["Draft"] = rate_limit(3000)
    assert "tomorrow" in post("/api/research", {"topic": "Voyager"})[-1]["message"]


def test_search_being_down_is_reported(model, monkeypatch):
    def down(query):
        raise RuntimeError("secret detail")
    monkeypatch.setattr(searcher, "search", down)
    message = post("/api/research", {"topic": "Voyager"})[-1]["message"]
    assert "isn't responding" in message and "secret" not in message


def test_unexpected_errors_hide_their_details(model, monkeypatch):
    model.fail["SearchPlan"] = RuntimeError("key gsk_123")
    message = post("/api/research", {"topic": "Voyager"})[-1]["message"]
    assert "gsk_123" not in message


def test_a_visitor_runs_out_and_the_lock_is_given_back(model):
    for _ in range(3):
        assert post("/api/research", {"topic": "Voyager"})[-1]["type"] == "result"
    assert "your 3 reports" in post("/api/research", {"topic": "Voyager"})[-1]["message"]
    assert main.working.acquire(blocking=False)
    main.working.release()


def test_only_one_run_at_a_time_and_a_refused_run_is_not_counted(model):
    main.working.acquire()
    try:
        assert "Someone else" in post("/api/research", {"topic": "Voyager"})[-1]["message"]
    finally:
        main.working.release()
    assert main.runs.left() == 10


def test_revising_uses_the_same_passages_and_checks_again(model):
    first = post("/api/research", {"topic": "सौर ऊर्जा"})[-1]
    events = post("/api/feedback", {
        "topic": "सौर ऊर्जा", "feedback": "Make it shorter",
        "report": first["report"], "passages": first["passages"],
    })
    assert [e["step"] for e in events if e["type"] == "step"] == ["write", "check"]
    assert events[-1]["type"] == "result"
    assert "Make it shorter" in [user for name, user in model.calls if name == "Draft"][-1]


@pytest.mark.parametrize("topic", ["", "ab", "x" * 201])
def test_bad_topics_are_refused(model, topic):
    assert client.post("/api/research", json={"topic": topic}).status_code == 422


def test_an_oversized_report_cannot_be_sent_for_revision(model):
    big = {"title": "t", "sections": [{"heading": "h", "sentences": [{"text": "x" * 1000}] * 13}]}
    body = {"topic": "topic", "feedback": "shorter", "report": big, "passages": [{"id": 1, "source": 1, "text": "x"}]}
    assert client.post("/api/feedback", json=body).status_code == 422


def test_other_sites_cannot_call_the_api():
    for origin, allowed in [
        ("https://research-pilot-ivory.vercel.app", True),
        ("https://someone-else.vercel.app", False),
        ("https://research-pilot-ivory.vercel.app.evil.com", False),
    ]:
        headers = client.get("/health", headers={"Origin": origin}).headers
        assert ("access-control-allow-origin" in headers) is allowed
