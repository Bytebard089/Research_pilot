import { useNavigate } from 'react-router-dom'
import {
  Search, Globe, FileText, Brain, RefreshCw, Database,
  Sparkles, ArrowRight, ChevronRight, Zap, Terminal, GitBranch,
  Network, Shield, Clock
} from 'lucide-react'

const PIPELINE = [
  { id: '01', label: 'Topic Input',        sub: 'Query parsing',       color: 'var(--amber)' },
  { id: '02', label: 'Web Searcher',       sub: '5 Tavily queries',    color: 'var(--teal-dim)' },
  { id: '03', label: 'Content Fetcher',    sub: 'HTML + PDF parsing',  color: 'var(--amber)' },
  { id: '04', label: 'Insight Extractor',  sub: 'Llama 3.1 via Groq', color: 'var(--teal-dim)' },
  { id: '05', label: 'Report Generator',   sub: 'Markdown + citations',color: 'var(--amber)' },
  { id: '06', label: 'Feedback Refiner',   sub: 'Human-in-the-loop',   color: 'var(--violet)' },
]

const FEATURES = [
  {
    icon: Globe,
    title: 'Multi-Query Search',
    desc: 'LLM generates 5 targeted queries. Tavily returns 12+ ranked, de-duplicated sources across the open web.',
    color: 'var(--amber)',
    tag: 'Search · Tavily',
  },
  {
    icon: FileText,
    title: 'Deep Content Extraction',
    desc: 'BeautifulSoup for HTML, PyMuPDF for academic PDFs — up to 10 pages, 8,000 tokens per document.',
    color: 'var(--teal-dim)',
    tag: 'Parse · PyMuPDF',
  },
  {
    icon: Brain,
    title: 'LLM Insight Analysis',
    desc: 'Llama 3.1-70B scores relevance, extracts key findings, statistics, and expert conclusions per source.',
    color: 'var(--amber)',
    tag: 'LLM · Groq',
  },
  {
    icon: Sparkles,
    title: 'Structured Report Output',
    desc: 'Full Markdown report: executive summary, findings, analysis, statistics, and numbered citations.',
    color: 'var(--teal-dim)',
    tag: 'Generate · LangGraph',
  },
  {
    icon: RefreshCw,
    title: 'Human-in-the-Loop Refinement',
    desc: 'Submit natural-language feedback. The Refiner agent rewrites the report following your exact instructions.',
    color: 'var(--violet)',
    tag: 'Refine · Agent',
  },
  {
    icon: Database,
    title: 'Semantic Memory',
    desc: 'ChromaDB + all-MiniLM-L6-v2 embeddings store every session. Future runs retrieve related past research.',
    color: 'var(--amber)',
    tag: 'Memory · ChromaDB',
  },
]

const STACK = [
  { name: 'LangGraph',        group: 'Orchestration', color: 'var(--amber)' },
  { name: 'Groq Inference',   group: 'LLM Runtime',   color: 'var(--teal-dim)' },
  { name: 'Llama 3.1-70B',    group: 'Foundation Model', color: 'var(--violet)' },
  { name: 'Tavily API',        group: 'Web Search',    color: 'var(--amber)' },
  { name: 'ChromaDB',          group: 'Vector Store',  color: 'var(--teal-dim)' },
  { name: 'FastAPI',           group: 'API Server',    color: 'var(--amber)' },
  { name: 'PyMuPDF',           group: 'PDF Parser',    color: 'var(--teal-dim)' },
  { name: 'React + TypeScript', group: 'Frontend',     color: 'var(--violet)' },
]

const EXAMPLES = [
  'Transformer architecture in NLP',
  'CRISPR gene editing 2024',
  'Quantum computing applications',
  'LLMs in medical diagnosis',
]

const METRICS = [
  { value: '12+', label: 'Sources / run',   icon: Globe,  color: 'var(--amber)' },
  { value: '5',   label: 'Search queries',   icon: Search, color: 'var(--teal-dim)' },
  { value: '<60s', label: 'Time to report', icon: Clock,  color: 'var(--violet)' },
]

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="relative min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Background */}
      <div className="dot-grid fixed inset-0 pointer-events-none" style={{ opacity: 0.6 }} />
      <div className="orb-amber w-[800px] h-[600px] top-[-200px] left-1/2 -translate-x-1/2" />
      <div className="orb-teal w-[600px] h-[500px] bottom-0 right-[-150px]" style={{ animationDelay: '3s' }} />

      {/* ── HERO ── */}
      <section className="relative max-w-5xl mx-auto px-6 pt-24 pb-20 z-10">

        {/* Eyebrow */}
        <div className="flex items-center justify-center mb-9">
          <div className="badge-amber" style={{ padding: '5px 14px', fontSize: '12px' }}>
            <GitBranch size={11} />
            Autonomous AI Research Agent · LangGraph Pipeline
          </div>
        </div>

        {/* H1 */}
        <h1
          className="text-center font-black tracking-tight leading-none mb-6"
          style={{ fontSize: 'clamp(52px, 9vw, 88px)' }}
        >
          <span style={{ color: 'var(--text-1)' }}>Research,</span>
          {' '}
          <span className="gradient-text">automated.</span>
        </h1>

        <p
          className="text-center max-w-xl mx-auto mb-10 leading-relaxed"
          style={{ color: 'var(--text-2)', fontSize: '16px' }}
        >
          Enter any topic. The agentic pipeline searches the web, fetches sources,
          extracts insights via LLM, and delivers a comprehensive cited report
          — in under 60 seconds.
        </p>

        {/* CTAs */}
        <div className="flex items-center justify-center gap-3 mb-12 flex-wrap">
          <button
            onClick={() => navigate('/research')}
            className="btn-primary text-[13px]"
            style={{ padding: '11px 22px', borderRadius: '10px' }}
          >
            <Terminal size={14} />
            Launch Research Agent
            <ArrowRight size={13} />
          </button>
          <button
            onClick={() => navigate('/history')}
            className="btn-ghost text-[13px]"
          >
            <Database size={13} />
            View past sessions
          </button>
        </div>

        {/* Example queries */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <span className="text-xs" style={{ color: 'var(--text-4)' }}>Try:</span>
          {EXAMPLES.map(ex => (
            <button
              key={ex}
              onClick={() => navigate('/research')}
              className="badge-neutral"
              style={{ padding: '4px 12px', fontSize: '11.5px' }}
            >
              {ex}
            </button>
          ))}
        </div>
      </section>

      {/* ── METRICS ── */}
      <section className="relative max-w-5xl mx-auto px-6 pb-14 z-10">
        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          {METRICS.map(({ value, label, icon: Icon, color }) => (
            <div
              key={label}
              className="card p-5 text-center"
              style={{ background: 'var(--bg-1)' }}
            >
              <div
                className="text-3xl font-black mb-1.5 mono"
                style={{ color }}
              >
                {value}
              </div>
              <div className="flex items-center justify-center gap-1.5" style={{ color: 'var(--text-4)', fontSize: '11px' }}>
                <Icon size={10} />
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PIPELINE DIAGRAM ── */}
      <section className="relative max-w-5xl mx-auto px-6 pb-16 z-10">
        <div className="card p-7" style={{ background: 'var(--bg-1)' }}>
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Network size={13} style={{ color: 'var(--amber)' }} />
                <span className="text-xs font-semibold uppercase tracking-widest mono" style={{ color: 'var(--text-3)' }}>
                  Agentic Pipeline
                </span>
              </div>
              <h2 className="text-lg font-bold text-white">How it works</h2>
            </div>
            <div className="badge-amber">LangGraph DAG</div>
          </div>

          {/* Steps */}
          <div className="flex items-start overflow-x-auto pb-2 -mx-2 px-2" style={{ gap: 0 }}>
            {PIPELINE.map((step, i) => (
              <div key={step.id} className="flex items-start" style={{ minWidth: 0 }}>
                <div className="flex flex-col items-center gap-2 px-3" style={{ minWidth: '110px' }}>
                  {/* Number bubble */}
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold mono shrink-0 transition-all duration-300 hover:scale-110"
                    style={{
                      background: `${step.color}12`,
                      border: `1.5px solid ${step.color}30`,
                      color: step.color,
                    }}
                  >
                    {step.id}
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-semibold text-white leading-tight">{step.label}</div>
                    <div className="text-[10px] mt-0.5 mono" style={{ color: 'var(--text-4)' }}>{step.sub}</div>
                  </div>
                </div>
                {i < PIPELINE.length - 1 && (
                  <div className="connector" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="relative max-w-5xl mx-auto px-6 pb-16 z-10">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-white mb-2">Built for depth, not speed</h2>
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>
            Every node in the pipeline is purpose-engineered for information quality.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {FEATURES.map(({ icon: Icon, title, desc, color, tag }, i) => (
            <div
              key={title}
              className="card p-5 group animate-float-in"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${color}10`, border: `1px solid ${color}20` }}
                >
                  <Icon size={16} style={{ color }} />
                </div>
                <span className="badge-neutral mono" style={{ fontSize: '10px', padding: '2px 8px' }}>
                  {tag}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-white mb-2">{title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-2)' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── TECH STACK ── */}
      <section className="relative max-w-5xl mx-auto px-6 pb-24 z-10">
        <div className="card-flat p-6">
          <div className="flex items-center gap-2 mb-5">
            <Shield size={13} style={{ color: 'var(--amber)' }} />
            <span className="text-xs font-semibold uppercase tracking-widest mono" style={{ color: 'var(--text-3)' }}>
              Technology Stack
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {STACK.map(({ name, group, color }) => (
              <div
                key={name}
                className="flex items-center gap-2.5 p-3 rounded-xl transition-all duration-150 cursor-default"
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border)',
                }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLElement
                  el.style.background = `${color}07`
                  el.style.borderColor = `${color}20`
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLElement
                  el.style.background = 'rgba(255,255,255,0.02)'
                  el.style.borderColor = 'var(--border)'
                }}
              >
                <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-white truncate">{name}</div>
                  <div className="text-[10px] mono" style={{ color: 'var(--text-4)' }}>{group}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <div className="relative max-w-5xl mx-auto px-6 pb-8 z-10">
        <div className="divider mb-6" />
        <div className="flex items-center justify-between flex-wrap gap-3">
          <span className="text-xs mono" style={{ color: 'var(--text-4)' }}>
            ResearchPilot — Autonomous AI Research Agent
          </span>
          <div className="flex items-center gap-4">
            <span className="text-xs mono flex items-center gap-1.5" style={{ color: 'var(--text-4)' }}>
              <Zap size={10} style={{ color: 'var(--amber)' }} />
              Powered by LangGraph + Groq
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
