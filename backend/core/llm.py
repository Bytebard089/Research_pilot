import os
import time
from typing import Callable, Optional, Type, TypeVar

import groq
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_groq import ChatGroq
from pydantic import BaseModel, ValidationError

from core.errors import ResearchError

MODEL = "openai/gpt-oss-20b"
LONGEST_WAIT = 65  # Groq's per-minute limit clears within a minute.
T = TypeVar("T", bound=BaseModel)


def _call(system: str, user: str, schema: Type[BaseModel], max_tokens: int) -> str:
    model = ChatGroq(
        api_key=os.getenv("GROQ_API_KEY"),
        model=MODEL,
        temperature=0.2,
        max_retries=0,
        timeout=60,
        reasoning_effort="low",
        model_kwargs={
            "max_completion_tokens": max_tokens,
            "include_reasoning": False,
            "response_format": {
                "type": "json_schema",
                "json_schema": {
                    "name": schema.__name__,
                    "strict": True,
                    "schema": schema.model_json_schema(),
                },
            },
        },
    )
    return model.invoke([SystemMessage(content=system), HumanMessage(content=user)]).content


def _retry_after(error: groq.RateLimitError) -> float:
    try:
        return float(error.response.headers.get("retry-after", 20))
    except ValueError:
        return 20.0


def ask(
    system: str,
    user: str,
    schema: Type[T],
    max_tokens: int,
    on_wait: Optional[Callable[[int], None]] = None,
) -> T:
    """Ask the model for one JSON object that matches `schema`."""
    for attempt in range(3):
        last = attempt == 2
        try:
            answer = _call(system, user, schema, max_tokens)
        except groq.RateLimitError as error:
            wait = _retry_after(error)
            if wait > LONGEST_WAIT:
                raise ResearchError("Today's free AI allowance is used up. Please try again tomorrow.") from error
            if last:
                raise ResearchError("The AI service is busy. Please try again in a minute.") from error
            if on_wait:
                on_wait(int(wait) + 1)
            time.sleep(wait + 1)
        except (groq.AuthenticationError, groq.PermissionDeniedError, groq.NotFoundError) as error:
            print(f"[LLM] {type(error).__name__}: {error}")
            raise ResearchError("The AI service isn't set up correctly on the server.") from error
        except groq.APIError as error:
            print(f"[LLM] {type(error).__name__}: {error}")
            if last:
                raise ResearchError("The AI service didn't give a usable answer. Please try again.") from error
        else:
            try:
                return schema.model_validate_json(answer)
            except ValidationError as error:
                print(f"[LLM] {schema.__name__} didn't match: {error.error_count()} problems")
                if last:
                    raise ResearchError("The AI service didn't give a usable answer. Please try again.") from error
    raise AssertionError("unreachable")
