import { useNavigate } from 'react-router-dom'
import { Search, Globe, FileText, Brain, RefreshCw, Database, Sparkles, ArrowRight, Zap } from 'lucide-react'

const features = [
  {
    icon: Globe,
    title: 'Autonomous Web Search',
    desc: 'Generates 5 targeted queries using Groq LLM, searches via Tavily API, and retrieves 12+ high-relevance sources automatically.',
    color: 'from-blue-500 to-cyan-500',
    glow: 'rgba(59, 130, 246, 0.15)'
  },
  {
    icon: FileText,
    title: 'PDF & HTML Parsing',
    desc: 'Fetches full page content from the web — including academic PDFs via PyMuPDF and HTML via BeautifulSoup for deep extraction.',
    color: 'from-purple-500 to-violet-500',
    glow: 'rgba(139, 92, 246, 0.15)'
  },
  {
    icon: Brain,
    title: 'LLM Insight Extraction',
    desc: 'Llama 3.1 via Groq extracts key findings, statistics, expert opinions, and relevance scores from each source.',
    color: 'from-violet-500 to-purple-600',
    glow: 'rgba(167, 139, 250, 0.15)'
  },
  {
    icon: Sparkles,
    title: 'Report Generation',
    desc: 'Produces structured, cited Markdown reports with executive summaries, key findings, analysis, and full references.',
    color: 'from-amber-500 to-orange-500',
    glow: 'rgba(245, 158, 11, 0.15)'
  },
  {
    icon: RefreshCw,
    title: 'Human-in-the-Loop',
    desc: 'Provide natural language feedback to iteratively refine any report — the AI adapts its output to your precise requirements.',
    color: 'from-green-500 to-emerald-500',
    glow: 'rgba(16, 185, 129, 0.15)'
  },
  {
    icon: Database,
    title: 'Persistent Memory',
    desc: 'ChromaDB with all-MiniLM-L6-v2 embeddings stores past sessions — enabling semantic retrieval and cross-session context.',
    color: 'from-rose-500 to-pink-500',
    glow: 'rgba(244, 63, 94, 0.15)'
  },
]

const pipeline = [
  { label: 'Topic Input', icon: Search, color: '#a78bfa' },
  { label: 'Web Searcher', icon: Globe, color: '#60a5fa' },
  { label: 'Paper Fetcher', icon: FileText, color: '#34d399' },
  { label: 'Insight Extractor', icon: Brain, color: '#f59e0b' },
  { label: 'Report Generator', icon: Sparkles, color: '#f472b6' },
  { label: 'Human Feedback', icon: RefreshCw, color: '#a78bfa' },
]

const techStack = [
  { name: 'LangGraph', color: '#a78bfa' },
  { name: 'Groq / Llama 3.1', color: '#60a5fa' },
  { name: 'Tavily API', color: '#34d399' },
  { name: 'FastAPI', color: '#f59e0b' },
  { name: 'ChromaDB', color: '#f472b6' },
  { name: 'React + TypeScript', color: '#60a5fa' },
  { name: 'PyMuPDF', color: '#a78bfa' },
  { name: 'BeautifulSoup', color: '#34d399' },
]

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="relative overflow-x-hidden">
      {/* Background orbs */}
      <div className="orb w-[600px] h-[600px] bg-purple-600 -top-64 -left-32 animate-pulse-glow" />
      <div className="orb w-[500px] h-[500px] bg-blue-600 top-1/2 -right-48 animate-pulse-glow" style={{ animationDelay: '1.5s' }} />
      <div className="orb w-[400px] h-[400px] bg-violet-700 bottom-0 left-1/2 animate-pulse-glow" style={{ animationDelay: '3s' }} />

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-6 pt-24 pb-20 text-center">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full text-sm font-medium"
          style={{ background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.2)', color: '#c084fc' }}>
          <Zap size={13} className="text-purple-400" />
          Agentic AI Pipeline · LangGraph + Groq + Tavily
        </div>

        {/* Headline */}
        <h1 className="text-6xl md:text-7xl font-black leading-[1.05] tracking-tight mb-7">
          <span className="text-white">Autonomous</span>
          <br />
          <span className="gradient-text">Research Intelligence</span>
        </h1>

        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed font-light">
          Enter any topic. ResearchPilot's multi-agent pipeline autonomously searches,
          fetches, extracts insights and delivers a comprehensive cited research report —
          with iterative human refinement.
        </p>

        {/* CTAs */}
        <div className="flex items-center justify-center gap-4 flex-wrap mb-16">
          <button
            onClick={() => navigate('/research')}
            className="btn-primary flex items-center gap-3 px-8 py-4 text-base"
          >
            <Search size={18} />
            Start Researching
            <ArrowRight size={16} className="opacity-70" />
          </button>
          <button
            onClick={() => navigate('/history')}
            className="btn-secondary flex items-center gap-2 px-6 py-4 text-base"
          >
            <Database size={16} />
            View History
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 md:grid-cols-3 gap-4 max-w-xl mx-auto mb-20">
          {[
            { value: '12+', label: 'Sources per run' },
            { value: '5', label: 'Search queries' },
            { value: '<60s', label: 'Report time' },
          ].map(({ value, label }) => (
            <div key={label} className="glass rounded-2xl p-4 shine">
              <div className="text-2xl font-bold gradient-text-purple mb-1">{value}</div>
              <div className="text-xs text-gray-500">{label}</div>
            </div>
          ))}
        </div>

        {/* Pipeline visualization */}
        <div className="relative max-w-5xl mx-auto">
          <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-gray-600 mb-8">
            Agentic Pipeline
          </h2>
          <div className="flex items-center justify-center gap-0 flex-wrap">
            {pipeline.map((step, i) => {
              const Icon = step.icon
              return (
                <div key={step.label} className="flex items-center">
                  <div className="flex flex-col items-center gap-2 group">
                    <div className="relative w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300"
                      style={{
                        background: `rgba(${step.color === '#a78bfa' ? '139,92,246' : step.color === '#60a5fa' ? '59,130,246' : step.color === '#34d399' ? '16,185,129' : step.color === '#f59e0b' ? '245,158,11' : '244,114,182'},0.1)`,
                        border: `1.5px solid ${step.color}30`
                      }}>
                      <Icon size={18} style={{ color: step.color }} />
                    </div>
                    <span className="text-[10px] text-gray-500 font-medium text-center max-w-[72px] leading-tight">{step.label}</span>
                  </div>
                  {i < pipeline.length - 1 && (
                    <div className="flex items-center justify-center w-8 mb-5">
                      <div className="w-6 h-px bg-gradient-to-r from-purple-500/30 to-blue-500/30" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-white mb-4">Built for depth, not shortcuts</h2>
          <p className="text-gray-500 max-w-lg mx-auto text-sm">Every component of the pipeline is purpose-built for research quality.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map(({ icon: Icon, title, desc, color, glow }, i) => (
            <div
              key={title}
              className="glass rounded-2xl p-6 group hover:border-purple-500/20 transition-all duration-300 shine cursor-default animate-float-up"
              style={{ animationDelay: `${i * 0.05}s` }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 40px ${glow}, 0 2px 8px rgba(0,0,0,0.3)`
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.boxShadow = ''
              }}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-5 bg-gradient-to-br ${color} opacity-90`}>
                <Icon size={18} className="text-white" />
              </div>
              <h3 className="text-white font-semibold mb-2 text-sm">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="relative max-w-7xl mx-auto px-6 pb-24">
        <div className="glass rounded-2xl p-8 text-center">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-gray-600 mb-6">Tech Stack</h3>
          <div className="flex items-center justify-center flex-wrap gap-2">
            {techStack.map(({ name, color }) => (
              <span key={name} className="tech-badge" style={{ cursor: 'default' }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
