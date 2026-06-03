import { useNavigate } from 'react-router-dom'
import {
  Search, Globe, FileText, Brain, RefreshCw, Database,
  Sparkles, ArrowRight, ChevronRight, BookOpen, Layers, Zap
} from 'lucide-react'

const pipeline = [
  { num: '01', label: 'Topic Input', sub: 'Your query' },
  { num: '02', label: 'Web Searcher', sub: '5 Tavily queries' },
  { num: '03', label: 'Paper Fetcher', sub: 'HTML + PDF parsing' },
  { num: '04', label: 'Insight Extractor', sub: 'Groq / Llama 3.1' },
  { num: '05', label: 'Report Generator', sub: 'Markdown + citations' },
  { num: '06', label: 'Feedback Refiner', sub: 'Human-in-the-loop' },
]

const features = [
  {
    icon: Globe,
    title: 'Multi-Query Web Search',
    desc: 'LLM generates 5 targeted search queries. Tavily searches return 12+ ranked, de-duplicated sources across the web.',
    accent: '#f59e0b',
  },
  {
    icon: FileText,
    title: 'Deep Content Extraction',
    desc: 'BeautifulSoup parses HTML; PyMuPDF extracts full text from academic PDFs — up to 10 pages, 8,000 characters each.',
    accent: '#14b8a6',
  },
  {
    icon: Brain,
    title: 'LLM Insight Analysis',
    desc: 'Llama 3.1 on Groq scores each source for relevance, extracts key points, statistics and expert conclusions.',
    accent: '#f59e0b',
  },
  {
    icon: Sparkles,
    title: 'Structured Report Output',
    desc: 'Generates a full Markdown report: executive summary, key findings, detailed analysis, data points, and numbered references.',
    accent: '#14b8a6',
  },
  {
    icon: RefreshCw,
    title: 'Human-in-the-Loop Refinement',
    desc: 'Submit natural-language feedback. The Refiner agent rewrites the report incorporating your exact instructions.',
    accent: '#f59e0b',
  },
  {
    icon: Database,
    title: 'Semantic Memory (ChromaDB)',
    desc: 'Stores all session reports + insights with all-MiniLM-L6-v2 embeddings. Future runs retrieve related past research for richer context.',
    accent: '#14b8a6',
  },
]

const stack = [
  { name: 'LangGraph', group: 'Orchestration' },
  { name: 'Groq / Llama 3.1', group: 'LLM' },
  { name: 'Tavily API', group: 'Search' },
  { name: 'ChromaDB', group: 'Memory' },
  { name: 'FastAPI', group: 'Backend' },
  { name: 'PyMuPDF', group: 'Parsing' },
  { name: 'BeautifulSoup', group: 'Parsing' },
  { name: 'React + TypeScript', group: 'Frontend' },
]

const examples = [
  'Transformer architecture in NLP',
  'CRISPR gene editing 2024',
  'Quantum computing applications',
  'LLMs in medical diagnosis',
]

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="relative bg-grid" style={{ background: '#0a0d14' }}>
      {/* Ambient glow blobs */}
      <div className="amber-glow w-[700px] h-[400px] top-0 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      <div className="amber-glow w-[500px] h-[500px] bottom-0 right-0 translate-x-1/3"
        style={{ animationDelay: '3s', background: 'radial-gradient(circle, rgba(20,184,166,0.06), transparent 70%)' }} />

      {/* ── HERO ── */}
      <section className="relative max-w-6xl mx-auto px-6 pt-20 pb-16 z-10">
        {/* Eyebrow */}
        <div className="flex justify-center mb-8">
          <div className="tag-amber">
            <Zap size={11} />
            Autonomous AI Research Agent · LangGraph Pipeline
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-center text-[60px] md:text-[72px] font-black leading-[1.0] tracking-tight mb-6">
          <span className="text-white">Research, </span>
          <span className="headline-gradient">automated.</span>
        </h1>

        <p className="text-center text-lg max-w-xl mx-auto mb-10 leading-relaxed" style={{ color: '#8892aa' }}>
          Enter any topic. ResearchPilot searches the web, fetches sources,
          extracts insights via LLM, and delivers a comprehensive, cited research report — in under 60 seconds.
        </p>

        {/* CTAs */}
        <div className="flex items-center justify-center gap-3 mb-14 flex-wrap">
          <button
            onClick={() => navigate('/research')}
            className="btn-primary px-7 py-3.5 text-sm"
          >
            <Search size={15} />
            Start Researching
            <ArrowRight size={14} />
          </button>
          <button
            onClick={() => navigate('/history')}
            className="btn-ghost px-6 py-3.5 text-sm"
          >
            <Database size={14} />
            View past sessions
          </button>
        </div>

        {/* Example topics */}
        <div className="flex items-center justify-center gap-2 flex-wrap mb-16">
          <span className="text-xs mr-1" style={{ color: '#4a5570' }}>Try:</span>
          {examples.map(ex => (
            <button key={ex} onClick={() => navigate('/research')} className="tag-neutral text-xs">
              {ex}
            </button>
          ))}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
          {[
            { value: '12+', label: 'Sources per run', icon: Globe },
            { value: '5', label: 'Search queries', icon: Search },
            { value: '<60s', label: 'Time to report', icon: Zap },
          ].map(({ value, label, icon: Icon }) => (
            <div key={label} className="card p-4 text-center">
              <div className="text-2xl font-black mb-1" style={{ color: '#f59e0b' }}>{value}</div>
              <div className="text-xs flex items-center justify-center gap-1.5" style={{ color: '#4a5570' }}>
                <Icon size={11} />
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PIPELINE DIAGRAM ── */}
      <section className="relative max-w-6xl mx-auto px-6 py-16 z-10">
        <div className="card p-8">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Layers size={14} style={{ color: '#f59e0b' }} />
              <span className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: '#f59e0b' }}>Agentic Pipeline</span>
            </div>
            <h2 className="text-xl font-bold text-white">How ResearchPilot works</h2>
          </div>

          <div className="flex items-start justify-center gap-0 flex-wrap md:flex-nowrap">
            {pipeline.map((step, i) => (
              <div key={step.num} className="flex items-start">
                <div className="flex flex-col items-center gap-2 px-3 py-2 group">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all duration-300 group-hover:scale-110"
                    style={{
                      background: 'rgba(245,158,11,0.08)',
                      border: '1.5px solid rgba(245,158,11,0.2)',
                      color: '#f59e0b',
                    }}>
                    {step.num}
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-semibold text-white whitespace-nowrap">{step.label}</div>
                    <div className="text-[10px] mt-0.5 whitespace-nowrap" style={{ color: '#4a5570' }}>{step.sub}</div>
                  </div>
                </div>
                {i < pipeline.length - 1 && (
                  <div className="flex items-start pt-[22px]">
                    <ChevronRight size={14} style={{ color: 'rgba(245,158,11,0.25)' }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="relative max-w-6xl mx-auto px-6 pb-16 z-10">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-white mb-2">Built for research depth</h2>
          <p className="text-sm" style={{ color: '#4a5570' }}>
            Every node in the pipeline is purpose-engineered for information quality.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {features.map(({ icon: Icon, title, desc, accent }, i) => (
            <div key={title}
              className="card p-5 group cursor-default animate-float-in"
              style={{ animationDelay: `${i * 0.06}s` }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement
                el.style.borderColor = `${accent}25`
                el.style.boxShadow = `0 4px 30px ${accent}10`
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement
                el.style.borderColor = ''
                el.style.boxShadow = ''
              }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `${accent}12`, border: `1.5px solid ${accent}25` }}>
                  <Icon size={15} style={{ color: accent }} />
                </div>
                <h3 className="text-sm font-semibold text-white">{title}</h3>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: '#8892aa' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── TECH STACK ── */}
      <section className="relative max-w-6xl mx-auto px-6 pb-24 z-10">
        <div className="card-elevated p-6">
          <div className="flex items-center gap-2 mb-5">
            <BookOpen size={13} style={{ color: '#f59e0b' }} />
            <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#4a5570' }}>
              Technology Stack
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {stack.map(({ name, group }) => (
              <div key={name} className="flex items-center gap-2 p-2.5 rounded-lg transition-colors duration-200"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(245,158,11,0.05)'
                  ;(e.currentTarget as HTMLElement).style.borderColor = 'rgba(245,158,11,0.12)'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)'
                  ;(e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.05)'
                }}
              >
                <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#f59e0b' }} />
                <div>
                  <div className="text-xs font-medium text-white">{name}</div>
                  <div className="text-[10px]" style={{ color: '#4a5570' }}>{group}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
