# ResearchPilot

Ask a question and get a short research report you can check. Click any sentence to see the passage it came from, marked on the page it was copied from.

**Try it:** [research-pilot-ivory.vercel.app](https://research-pilot-ivory.vercel.app). The server sleeps when nobody uses it, so the first visit can take a minute.

## Why

AI reports read well even when they are wrong, and a list of links at the bottom doesn't tell you which sentence to doubt. ResearchPilot ties each sentence to the text behind it and marks the ones its sources don't back.

## How it works

```
topic
  → search   writes search queries and finds pages (Tavily)
  → read     downloads up to five web pages or PDFs
  → pick     finds the closest passages by meaning, then the model drops the irrelevant ones
  → write    drafts the report, each sentence listing the passages it used
  → check    compares every sentence with its passages
```

The steps are a LangGraph graph. The server sends each event to the browser as it happens, so the progress you see is what the server is doing.

**The check has two parts.** The model judges whether the cited passages state the sentence. Then plain code looks for every number in the sentence, because a wrong figure is easy for a model to miss. If the check can't run, the report says so.

**Asking for changes** rewrites the report from the same passages and checks it again. Earlier versions are kept.

## What it can't do

- The checker is an AI and makes mistakes. The marked passage is there so you can judge for yourself.
- "Backed by the source" means the page says it. The page can still be wrong.
- It reads the first 8,000 characters of each page and the first ten pages of a PDF.
- Free limits: 10 reports a day in total and 3 per visitor. One runs at a time.
- Reports are stored in your browser only. Clearing its data deletes them.

## Built with

| Part | Choice |
|---|---|
| Steps | LangGraph |
| Model | `openai/gpt-oss-20b` on Groq, with strict JSON output |
| Search | Tavily |
| Passage search | ChromaDB in memory, with all-MiniLM-L6-v2 on ONNX Runtime |
| Server | FastAPI |
| Site | React, TypeScript, Tailwind, Vite |

The embedding model runs on ONNX Runtime instead of PyTorch so that the server fits in 512 MB.

## Run it

You need Python 3.11, Node 22, a [Groq key](https://console.groq.com) and a [Tavily key](https://tavily.com).

```bash
cd backend
python3.11 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env    # add your keys
uvicorn main:app --reload
```

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The tests use stand-ins for Groq, Tavily and the web, so they need no keys:

```bash
cd backend && pytest
```
