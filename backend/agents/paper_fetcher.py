import requests
from bs4 import BeautifulSoup
import fitz  # PyMuPDF
import io
from typing import Optional
from core.state import ResearchState
import time

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
}

def fetch_url_content(url: str, timeout: int = 8) -> Optional[str]:
    try:
        response = requests.get(url, headers=HEADERS, timeout=timeout)
        if response.status_code != 200:
            return None

        content_type = response.headers.get("content-type", "")

        if "pdf" in content_type or url.endswith(".pdf"):
            return extract_pdf_text(response.content)
        else:
            return extract_html_text(response.text)

    except Exception as e:
        print(f"[PaperFetcher] Fetch error for {url}: {e}")
        return None

def extract_pdf_text(pdf_bytes: bytes) -> Optional[str]:
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        text = ""
        for page_num in range(min(10, len(doc))):
            page = doc[page_num]
            text += page.get_text()
        doc.close()
        return text[:8000] if text else None
    except Exception as e:
        print(f"[PaperFetcher] PDF parse error: {e}")
        return None

def extract_html_text(html: str) -> Optional[str]:
    try:
        soup = BeautifulSoup(html, "html.parser")
        for tag in soup(["script", "style", "nav", "footer", "header", "aside", "ads"]):
            tag.decompose()
        main_content = (
            soup.find("article") or
            soup.find("main") or
            soup.find(class_=["content", "article", "post", "entry"]) or
            soup.find("body")
        )
        if main_content:
            text = main_content.get_text(separator="\n", strip=True)
        else:
            text = soup.get_text(separator="\n", strip=True)
        lines = [line.strip() for line in text.split("\n") if len(line.strip()) > 40]
        return "\n".join(lines)[:8000]
    except Exception as e:
        print(f"[PaperFetcher] HTML parse error: {e}")
        return None

def paper_fetcher_node(state: ResearchState) -> ResearchState:
    print(f"[PaperFetcher] Fetching content from {len(state['search_results'])} sources")

    fetched = []
    fetch_count = 0
    max_fetch = 8

    for result in state["search_results"]:
        if fetch_count >= max_fetch:
            break

        url = result.get("url", "")
        if not url:
            continue

        content = fetch_url_content(url)

        if content and len(content) > 200:
            fetched.append({
                "title": result.get("title", "Untitled"),
                "url": url,
                "content": content,
                "snippet": result.get("content", ""),
                "score": result.get("score", 0)
            })
            fetch_count += 1
            print(f"[PaperFetcher] ✓ Fetched: {result.get('title', url)[:60]}")
        else:
            fetched.append({
                "title": result.get("title", "Untitled"),
                "url": url,
                "content": result.get("content", ""),
                "snippet": result.get("content", ""),
                "score": result.get("score", 0)
            })

        time.sleep(0.3)

    print(f"[PaperFetcher] Successfully fetched {len(fetched)} sources")

    trace = list(state.get("trace", []))
    trace.append({
        "step": "paper_fetcher",
        "summary": f"Fetched content for {len(fetched)} sources (max {max_fetch})."
    })

    return {
        **state,
        "fetched_content": fetched,
        "status": "fetching_complete",
        "trace": trace
    }
