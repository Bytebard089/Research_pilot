# 🚀 ResearchPilot — Autonomous AI Research Assistant

> An agentic AI system that autonomously searches the web, fetches sources, extracts insights, and generates comprehensive cited research reports — with human-in-the-loop refinement.

[![CI/CD](https://github.com/yourusername/researchpilot/actions/workflows/ci.yml/badge.svg)](https://github.com/yourusername/researchpilot/actions)

**Live Demo:** [researchpilot.vercel.app](https://researchpilot.vercel.app)

---

## 🧠 Architecture

```
Topic Input
    ↓
Web Searcher (Tavily API — 5 queries, 12+ sources)
    ↓
Paper Fetcher (HTML + PDF parsing via BeautifulSoup + PyMuPDF)
    ↓
Insight Extractor (Groq/Llama-3.1 — key points, stats, conclusions)
    ↓
Report Generator (Structured Markdown with citations)
    ↓
Human Feedback Loop
    ↓
Refiner (LLM re-runs with feedback context)
    ↓
Export (Markdown download)
```

**Memory:** ChromaDB stores all sessions with all-MiniLM-L6-v2 embeddings for semantic retrieval of related past research.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Agentic Pipeline | LangGraph |
| LLM | Groq (Llama-3.1-8b-instant) |
| Web Search | Tavily API |
| PDF Parsing | PyMuPDF (fitz) |
| HTML Parsing | BeautifulSoup4 |
| Vector Memory | ChromaDB + all-MiniLM-L6-v2 |
| Backend | FastAPI + Python |
| Frontend | React + TypeScript + Tailwind |
| Containerization | Docker |
| CI/CD | GitHub Actions |
| Deploy | Vercel (frontend) + Render (backend) |

---

## 🚀 Local Setup

### Prerequisites
- Python 3.11+
- Node.js 20+
- Groq API key (free at [console.groq.com](https://console.groq.com))
- Tavily API key (free tier at [tavily.com](https://tavily.com))

### Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Add your API keys to .env
python main.py
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:8000
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🐳 Docker

```bash
cd backend
docker build -t researchpilot-backend .
docker run -p 8000:8000 \
  -e GROQ_API_KEY=your_key \
  -e TAVILY_API_KEY=your_key \
  researchpilot-backend
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/research` | Start new research session |
| POST | `/api/feedback` | Submit feedback to refine report |
| GET | `/api/session/{id}` | Get session status |
| GET | `/api/sessions/history` | Get all past sessions |
| GET | `/api/download/{id}` | Download report as Markdown |

---

## 🔄 LangGraph Pipeline

The pipeline uses two separate graphs:

**Research Graph** (5 nodes):
```
web_searcher → paper_fetcher → insight_extractor → report_generator → END
```

**Refine Graph** (1 node):
```
refiner → END
```

State is passed through `ResearchState` TypedDict across all nodes, enabling clean separation of concerns and easy debugging.

---

## 💾 Memory System

ChromaDB stores:
- **Session reports** — full research reports with topic metadata
- **Extracted insights** — individual source insights per session

On each new research request, the system queries ChromaDB for semantically similar past sessions and passes them as context to the LLM — enabling cross-session knowledge building.

---

## 🌟 Key Features

- **Autonomous web research** — no manual source selection
- **PDF support** — fetches and parses academic papers
- **Human-in-the-loop refinement** — natural language feedback improves reports iteratively
- **Persistent memory** — learns from past research sessions
- **Full citations** — every claim linked to source
- **Markdown export** — download complete reports

---

## 👩‍💻 Built By

**Isha Tomar** — 2nd year B.Tech CS student building production AI systems.

- GitHub: [github.com/Bytebard089](https://github.com/Bytebard089)
- HireLoop: [hire-loop-lac.vercel.app](https://hire-loop-lac.vercel.app)
- ChurnGuard: [churnguard-ten.vercel.app](https://churnguard-ten.vercel.app)
