"""Daily caps that protect the free Groq and Tavily quotas. Counts reset on restart."""
import os
import threading
from collections import Counter
from datetime import datetime, timezone

from core.errors import ResearchError


class DailyLimit:
    def __init__(self, total: int, per_visitor: int, what: str):
        self.total, self.per_visitor, self.what = total, per_visitor, what
        self._lock = threading.Lock()
        self._day = None
        self._counts: Counter = Counter()

    def _today(self) -> Counter:
        day = datetime.now(timezone.utc).date()
        if day != self._day:
            self._day, self._counts = day, Counter()
        return self._counts

    def take(self, visitor: str) -> None:
        with self._lock:
            counts = self._today()
            if sum(counts.values()) >= self.total:
                raise ResearchError(f"This free demo has used all its {self.what} for today. Please come back tomorrow.")
            if counts[visitor] >= self.per_visitor:
                raise ResearchError(f"You've used your {self.per_visitor} {self.what} for today. Please come back tomorrow.")
            counts[visitor] += 1

    def left(self) -> int:
        with self._lock:
            return max(0, self.total - sum(self._today().values()))


def from_env(name: str, default: int) -> int:
    return int(os.getenv(name) or default)
