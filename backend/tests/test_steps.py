import numpy as np
import pytest

import agents.paper_fetcher as fetcher
import core.memory as memory
from agents.citation_checker import check, missing_numbers
from agents.insight_extractor import PASSAGE_CHARS, format_passages, split_passages


def test_passages_keep_every_word_and_stay_short():
    text = "First point here. " * 60 + "word " * 400 + "\nLast line."
    pieces = split_passages(text)
    assert " ".join(pieces).split() == text.split()
    assert all(0 < len(p) <= PASSAGE_CHARS for p in pieces)
    assert split_passages("") == []


@pytest.mark.parametrize("sentence,evidence,missing", [
    ("It cost 1,200 dollars.", "The price was 1200 dollars.", []),
    ("It has 5 moons.", "Voyager found five new moons.", []),
    ("It holds 180 minutes.", "It holds 90 minutes.", ["180"]),
    ("It rose 3.5%.", "It rose 3.50 percent.", []),
    ("In 1977.", "Launched on Sept. 5, 1977.", []),
])
def test_missing_numbers(sentence, evidence, missing):
    assert missing_numbers(sentence, evidence) == missing


@pytest.mark.parametrize("url", [
    "http://127.0.0.1/", "http://localhost:8000/", "http://169.254.169.254/latest/meta-data",
    "http://10.0.0.1/", "http://[::1]/", "file:///etc/passwd", "http://",
])
def test_private_addresses_are_never_opened(url):
    assert not fetcher.is_public(url)
    assert fetcher.download(url) is None


def test_a_redirect_to_a_private_address_is_not_followed(monkeypatch):
    opened = []

    class Redirect:
        is_redirect, headers = True, {"location": "http://127.0.0.1/admin"}
        def __enter__(self): return self
        def __exit__(self, *a): pass

    monkeypatch.setattr(fetcher.requests, "get", lambda url, **k: opened.append(url) or Redirect())
    assert fetcher.download("http://93.184.215.14/") is None
    assert opened == ["http://93.184.215.14/"]


def test_page_text_drops_menus_and_keeps_paragraphs():
    html = b"<nav><p>Menu that is long enough to be mistaken for text</p></nav><main><p>The record carries greetings in <b>55</b> languages.</p></main>"
    assert fetcher.html_text(html) == "The record carries greetings in 55 languages."


def test_the_embedding_model_ranks_by_meaning():
    passages = [
        {"source": 1, "text": "Bread dough rises because yeast makes gas."},
        {"source": 1, "text": "Solar panels turn sunlight into electricity."},
        {"source": 2, "text": "Batteries store power for the night."},
    ]
    best = memory.closest_passages("renewable energy", passages, 1)
    assert [p["text"][:5] for p in best] == ["Solar", "Batte"]
    assert np.isclose(np.linalg.norm(memory.embed(["hello"])[0]), 1)


def test_copied_text_reads_like_the_page_without_footnotes_or_tables():
    page = b"""<body><main><table><tr><td>A long infobox cell that nobody would ever quote in a report</td></tr></table>
    <p>The <b>records</b>, <a href="x">launched</a> in 1977<sup class="reference">[12]</sup>, carry<br>sounds and pictures.</p></main></body>"""
    assert fetcher.html_text(page) == "The records, launched in 1977, carry sounds and pictures."


def test_the_model_is_told_which_page_a_passage_came_from():
    # A real run credited Voyager 2's distance to Voyager 1, because the passage only said "It is".
    text = format_passages([{
        "id": 1, "title": "Voyager 2", "before": "It was launched first.", "text": "It is 143.05 AU from Earth.",
    }])
    assert "Page title: Voyager 2" in text
    assert "Just before: It was launched first." in text


def test_a_number_in_a_name_is_not_a_missing_figure(model):
    passages = [{"id": 1, "title": "Voyager 2", "before": "", "text": "It holds greetings in 55 languages."}]
    sentences = [{"text": "Voyager 2 has greetings in 55 languages.", "passages": [1]}]
    report = check({"sections": [{"sentences": sentences}]}, passages, lambda s: None)
    assert report["sections"][0]["sentences"][0]["status"] == "supported"
