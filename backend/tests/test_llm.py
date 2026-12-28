import pytest
from groq.resources.chat.completions import Completions

import core.llm as llm
from core.errors import ResearchError
from core.state import SearchPlan


@pytest.fixture
def sent(monkeypatch):
    """Lets the real client build its request, and stops it just before the network."""
    monkeypatch.setenv("GROQ_API_KEY", "test")
    requests = []

    def create(self, **request):
        requests.append(request)
        message = {"role": "assistant", "content": create.reply}
        return {"choices": [{"index": 0, "finish_reason": "stop", "message": message}], "model": "m"}

    create.reply = '{"queries": ["a"]}'
    monkeypatch.setattr(Completions, "create", create)
    return requests, create


def test_the_request_asks_for_strict_json_from_the_current_model(sent):
    requests, _ = sent
    assert llm.ask("system", "user", SearchPlan, 400).queries == ["a"]
    request = requests[0]
    assert request["model"] == "openai/gpt-oss-20b"
    assert request["reasoning_effort"] == "low"
    assert request["max_completion_tokens"] == 400
    schema = request["response_format"]["json_schema"]
    assert schema["strict"] is True
    assert schema["schema"]["additionalProperties"] is False
    assert schema["schema"]["required"] == ["queries"]


def test_an_answer_that_does_not_fit_is_tried_three_times(sent):
    requests, create = sent
    create.reply = '{"queries": '
    with pytest.raises(ResearchError, match="usable answer"):
        llm.ask("system", "user", SearchPlan, 400)
    assert len(requests) == 3
