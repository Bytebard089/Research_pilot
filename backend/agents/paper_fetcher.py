import ipaddress
import socket
from concurrent.futures import ThreadPoolExecutor
from typing import Optional
from urllib.parse import urljoin, urlsplit

import pymupdf
import requests
from bs4 import BeautifulSoup
from langgraph.types import StreamWriter

from core.errors import ResearchError
from core.state import ResearchState

MAX_SOURCES = 5
MAX_BYTES = 4_000_000
MAX_HTML = 1_500_000
MAX_TEXT = 8000
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; ResearchPilot/2.0)"}


def is_public(url: str) -> bool:
    """False for addresses inside a private network, which a web page must not make us open."""
    parts = urlsplit(url)
    if parts.scheme not in ("http", "https") or not parts.hostname:
        return False
    try:
        found = socket.getaddrinfo(parts.hostname, parts.port or 443, proto=socket.IPPROTO_TCP)
    except (OSError, ValueError):
        return False
    return bool(found) and all(ipaddress.ip_address(a[4][0].split("%")[0]).is_global for a in found)


def download(url: str) -> Optional[tuple]:
    """(content type, bytes) of a public page, following at most 3 redirects."""
    for _ in range(4):
        if not is_public(url):
            return None
        with requests.get(url, headers=HEADERS, timeout=8, stream=True, allow_redirects=False) as r:
            if r.is_redirect:
                url = urljoin(url, r.headers["location"])
                continue
            if r.status_code != 200:
                return None
            body = bytearray()
            for chunk in r.iter_content(65536):
                body += chunk
                if len(body) > MAX_BYTES:
                    return None
            return r.headers.get("content-type", "").lower(), bytes(body)
    return None


def pdf_text(data: bytes) -> str:
    with pymupdf.open(stream=data, filetype="pdf") as doc:
        return "\n".join(doc[i].get_text() for i in range(min(10, len(doc))))


def html_text(data: bytes) -> str:
    soup = BeautifulSoup(data[:MAX_HTML], "html.parser")
    for tag in soup(["script", "style", "nav", "footer", "header", "aside", "form", "noscript", "table"]) + soup.select("sup.reference, .noprint, .mw-editsection"):
        tag.decompose()
    for br in soup("br"):
        br.replace_with(" ")
    main = soup.find("article") or soup.find("main") or soup.body or soup
    blocks = main.find_all(["p", "li", "blockquote"]) or [main]
    lines = [" ".join(b.get_text().split()) for b in blocks if not b.find(["p", "li"])]
    return "\n".join(line for line in lines if len(line) > 40)


def read_page(url: str) -> str:
    try:
        page = download(url)
        if not page:
            return ""
        kind, data = page
        if "pdf" in kind or data[:5] == b"%PDF-":
            return pdf_text(data)[:MAX_TEXT]
        if "html" in kind or "text" in kind:
            return html_text(data)[:MAX_TEXT]
    except Exception as error:
        print(f"[PaperFetcher] {type(error).__name__} for {url}")
    return ""


def paper_fetcher_node(state: ResearchState, writer: StreamWriter) -> dict:
    writer({"type": "step", "step": "read"})
    documents = []
    # Three at a time keeps memory low on a small server.
    with ThreadPoolExecutor(max_workers=3) as pool:
        texts = pool.map(lambda r: read_page(r["url"]), state["results"][:MAX_SOURCES + 3])
        for result, text in zip(state["results"], texts):
            if len(documents) == MAX_SOURCES:
                break
            whole = len(text) > 200
            text = text if whole else result["snippet"]
            if len(text) < 80:
                writer({"type": "skipped", "title": result["title"]})
                continue
            source = {"id": len(documents) + 1, "title": result["title"], "url": result["url"]}
            documents.append({**source, "text": text})
            writer({"type": "source", "source": source, "whole": whole})

    if not documents:
        raise ResearchError("None of the pages found could be read. Try wording the topic differently.")
    return {
        "documents": documents,
        "sources": [{k: d[k] for k in ("id", "title", "url")} for d in documents],
    }
