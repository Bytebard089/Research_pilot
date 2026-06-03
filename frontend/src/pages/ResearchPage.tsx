import { useState } from 'react'
import {
  Search, Download, RefreshCw, ExternalLink, AlertCircle,
  CheckCircle2, Globe, FileText, Brain, Sparkles,
  ChevronDown, ChevronUp, Terminal, ArrowUpRight, Network,
  CornerDownRight, Cpu
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import toast from 'react-hot-toast'
import { startResearch, submitFeedback, downloadReport } from '../utils/api'
import { ResearchResponse, Source, TraceEntry } from '../types'

type Stage = 'idle' | 'searching' | 'fetching' | 'extracting' | 'generating' | 'done' | 'refining' | 'refined' | 'error'

const PIPELINE_STEPS = [
  { key: 'searching',  label: 'Web Search',        icon: Globe,     desc: '5 targeted Tavily queries · 12+ sources',     color: 'var(--amber)' },
  { key: 'fetching',   label: 'Fetch Content',      icon: FileText,  desc: 'HTML & PDF extraction · 8 sources',           color: 'var(--teal-dim)' },
  { key: 'extracting', label: 'Extract Insights',   icon: Brain,     desc: 'LLM relevance scoring · key findings',        color: 'var(--amber)' },
  { key: 'generating', label: 'Generate Report',    icon: Sparkles,  desc: 'Structured Markdown · numbered citations',    color: 'var(--teal-dim)' },
]

const STAGE_LABELS: Record<Stage, string> = {
  idle:      '',
  searching: 'Agent searching the web…',
  fetching:  'Fetching source content…',
  extracting:'Extracting insights via LLM…',
  generating:'Synthesizing research report…',
  done:      'Report ready',
  refining:  'Refining with your feedback…',
  refined:   'Report refined',
  error:     'Pipeline error',
}

const EXAMPLES = [
  'Transformer architecture in NLP',
  'CRISPR gene editing 2024',
  'Quantum computing applications',
  'LLMs in medical diagnosis',
  'Multimodal AI models',
]

export default function ResearchPage() {
  const [topic, setTopic]           = useState('')
  const [stage, setStage]           = useState<Stage>('idle')
  const [result, setResult]         = useState<ResearchResponse | null>(null)
  const [feedback, setFeedback]     = useState('')
  const [showRefined, setShowRefined]   = useState(false)
  const [showTrace, setShowTrace]       = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)

  const isProcessing = ['searching', 'fetching', 'extracting', 'generating', 'refining'].includes(stage)

  const handleResearch = async () => {
    if (!topic.trim()) return toast.error('Please enter a research topic')
    setStage('searching'); setResult(null); setShowRefined(false)
    setShowTrace(false); setShowFeedback(false)

    let interval: ReturnType<typeof setInterval> | undefined
    try {
      const stages: Stage[] = ['searching', 'fetching', 'extracting', 'generating']
      let idx = 0
      interval = setInterval(() => {
        idx++
        if (idx < stages.length) setStage(stages[idx])
      }, 8000)

      const res = await startResearch(topic)
      setResult(res); setStage('done')
      toast.success('Research report generated')
    } catch (e: any) {
      setStage('error')
      toast.error(e.response?.data?.detail || 'Research pipeline failed')
    } finally {
      if (interval) clearInterval(interval)
    }
  }

  const handleFeedback = async () => {
    if (!feedback.trim() || !result?.session_id) return
    setStage('refining')
    try {
      const res = await submitFeedback({ session_id: result.session_id, feedback })
      setResult(res); setStage('refined'); setShowRefined(true); setFeedback('')
      toast.success('Report refined successfully')
    } catch (e: any) {
      setStage('done')
      toast.error(e.response?.data?.detail || 'Refinement failed')
    }
  }

  const activeReport = showRefined && result?.refined_report ? result.refined_report : result?.report

  // Derived state for pipeline progress
  const stageOrder: Stage[] = ['searching', 'fetching', 'extracting', 'generating']
  const currentIdx = stageOrder.indexOf(stage as any)

  return (
    <div className="relative min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* BG */}
      <div className="line-grid fixed inset-0 pointer-events-none" style={{ opacity: 0.4 }} />
      <div className="orb-amber w-[600px] h-[400px] top-[-100px] right-[-100px]" style={{ opacity: 0.7 }} />

      <div className="relative z-10 max-w-3xl mx-auto px-5 py-10">

        {/* ── Page Header ── */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Terminal size={13} style={{ color: 'var(--amber)' }} />
            <span className="text-xs font-semibold uppercase tracking-widest mono" style={{ color: 'var(--text-3)' }}>
              Research Agent
            </span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-1.5">
            Research <span style={{ color: 'var(--amber)' }}>anything.</span>
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>
            The LangGraph pipeline will autonomously search, fetch, analyze, and synthesize a complete cited report.
          </p>
        </div>

        {/* ── Search Bar ── */}
        <div className="flex gap-2.5 mb-8">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-4)' }} />
            <input
              id="research-topic-input"
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !isProcessing && handleResearch()}
              placeholder="Enter research topic, e.g. 'Transformer attention mechanisms in 2024'…"
              className="research-input pl-11 pr-4 py-3.5 text-sm"
              disabled={isProcessing}
            />
          </div>
          <button
            id="research-submit-btn"
            onClick={handleResearch}
            disabled={isProcessing && stage !== 'refining'}
            className="btn-primary text-[13px] shrink-0"
            style={{ padding: '10px 20px', minWidth: '110px', justifyContent: 'center' }}
          >
            {isProcessing && stage !== 'refining' ? (
              <>
                <div className="flex gap-0.5">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
                Running…
              </>
            ) : (
              <><Search size={13} />Run Agent</>
            )}
          </button>
        </div>

        {/* ── Pipeline Progress ── */}
        {(isProcessing || ['done', 'refined', 'error'].includes(stage)) && stage !== 'refining' && (
          <div className="card mb-8 animate-float-in overflow-hidden">
            {/* Terminal chrome */}
            <div className="terminal-header">
              <div className="terminal-dot" style={{ background: '#ff5f56' }} />
              <div className="terminal-dot" style={{ background: '#ffbd2e' }} />
              <div className="terminal-dot" style={{ background: '#27c93f' }} />
              <span className="text-xs mono ml-3" style={{ color: 'var(--text-3)' }}>
                researchpilot — langgraph-agent
              </span>
              <span className="ml-auto mono text-[10px]" style={{ color: 'var(--text-4)' }}>
                {stage === 'done' || stage === 'refined' ? '✓ completed' : stage === 'error' ? '✗ error' : '● running'}
              </span>
            </div>

            <div className="p-5">
              {/* Status row */}
              <div className={`flex items-center justify-between px-4 py-2.5 rounded-xl mb-5 text-sm font-medium ${
                stage === 'error' ? 'status-error' :
                ['done', 'refined'].includes(stage) ? 'status-success' :
                'status-processing'
              }`}>
                <div className="flex items-center gap-2">
                  {stage === 'error' ? (
                    <AlertCircle size={13} />
                  ) : ['done', 'refined'].includes(stage) ? (
                    <CheckCircle2 size={13} />
                  ) : (
                    <Cpu size={13} style={{ animation: 'rotate-slow 2s linear infinite' }} />
                  )}
                  <span className="mono text-xs">{STAGE_LABELS[stage]}</span>
                </div>
                {['done', 'refined'].includes(stage) && result && (
                  <span className="text-xs opacity-60 mono">
                    {result.sources?.length ?? 0} sources · {result.trace?.length ?? 0} steps
                  </span>
                )}
              </div>

              {/* Step indicators */}
              <div className="grid grid-cols-4 gap-2">
                {PIPELINE_STEPS.map(({ key, label, icon: Icon, desc, color }) => {
                  const ti = stageOrder.indexOf(key as any)
                  const isDone  = ti < currentIdx || ['done', 'refined'].includes(stage)
                  const isActive = key === stage

                  return (
                    <div
                      key={key}
                      className="p-3 rounded-xl transition-all duration-300"
                      style={{
                        background: isDone ? 'rgba(45,212,191,0.05)' : isActive ? 'var(--amber-glow-2)' : 'rgba(255,255,255,0.02)',
                        border: `1px solid ${isDone ? 'rgba(45,212,191,0.2)' : isActive ? 'rgba(245,158,11,0.2)' : 'var(--border)'}`,
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <div
                          className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                          style={{
                            background: isDone ? 'rgba(45,212,191,0.12)' : isActive ? `${color}12` : 'rgba(255,255,255,0.04)',
                          }}
                        >
                          {isDone ? (
                            <CheckCircle2 size={11} style={{ color: 'var(--teal-dim)' }} />
                          ) : (
                            <Icon size={11} style={{ color: isActive ? color : 'var(--text-4)' }} />
                          )}
                        </div>
                        <span
                          className="text-[11px] font-semibold truncate"
                          style={{ color: isDone ? 'var(--teal-dim)' : isActive ? color : 'var(--text-4)' }}
                        >
                          {label}
                        </span>
                      </div>
                      {isActive && (
                        <p className="text-[10px] mono leading-tight" style={{ color: 'var(--text-3)' }}>{desc}</p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── Report Output ── */}
        {result && activeReport && (
          <div className="space-y-3 animate-float-in">

            {/* Toolbar */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-1.5">
                {result.refined_report && (
                  <div
                    className="flex items-center p-0.5 gap-0.5 rounded-xl"
                    style={{ background: 'var(--bg-2)', border: '1px solid var(--border)' }}
                  >
                    <button
                      id="view-original-report-btn"
                      onClick={() => setShowRefined(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background: !showRefined ? 'var(--bg-3)' : 'transparent',
                        color: !showRefined ? 'var(--text-1)' : 'var(--text-3)',
                      }}
                    >
                      Original
                    </button>
                    <button
                      id="view-refined-report-btn"
                      onClick={() => setShowRefined(true)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all"
                      style={{
                        background: showRefined ? 'var(--amber-glow)' : 'transparent',
                        color: showRefined ? 'var(--amber)' : 'var(--text-3)',
                      }}
                    >
                      <Sparkles size={10} />
                      Refined
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  id="download-report-btn"
                  onClick={() => downloadReport(result.session_id, showRefined)}
                  className="btn-ghost text-xs"
                  style={{ padding: '7px 13px' }}
                >
                  <Download size={12} />
                  Export .md
                </button>
                <button
                  onClick={() => setShowFeedback(f => !f)}
                  className="btn-ghost text-xs"
                  style={{ padding: '7px 13px' }}
                >
                  <RefreshCw size={12} />
                  Refine
                </button>
              </div>
            </div>

            {/* Refined notice */}
            {showRefined && result.refined_report && (
              <div
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs"
                style={{ background: 'var(--amber-glow-2)', border: '1px solid rgba(245,158,11,0.15)', color: 'var(--amber)' }}
              >
                <Sparkles size={11} />
                Showing AI-refined version
                <button
                  onClick={() => setShowRefined(false)}
                  className="ml-auto text-xs hover:underline transition-all"
                  style={{ color: 'var(--text-3)' }}
                >
                  ← Original
                </button>
              </div>
            )}

            {/* Report document */}
            <div
              className="rounded-2xl overflow-hidden"
              style={{ background: 'var(--bg-1)', border: '1px solid var(--border)' }}
            >
              {/* Doc header chrome */}
              <div
                className="flex items-center justify-between px-5 py-3"
                style={{ background: 'var(--bg-2)', borderBottom: '1px solid var(--border)' }}
              >
                <div className="flex items-center gap-3">
                  <FileText size={12} style={{ color: 'var(--amber)' }} />
                  <span className="text-xs mono truncate max-w-sm" style={{ color: 'var(--text-2)' }}>
                    {topic || 'Research Report'}
                  </span>
                </div>
                <div className="badge-teal">
                  <CheckCircle2 size={9} />
                  Generated
                </div>
              </div>
              {/* Body */}
              <div className="px-7 py-8 report-prose">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{activeReport}</ReactMarkdown>
              </div>
            </div>

            {/* Sources */}
            {result.sources && result.sources.length > 0 && (
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <ExternalLink size={12} style={{ color: 'var(--amber)' }} />
                  <h3 className="text-sm font-semibold text-white">References</h3>
                  <span className="ml-auto text-xs mono" style={{ color: 'var(--text-4)' }}>
                    {result.sources.length} sources
                  </span>
                </div>
                <div className="space-y-1">
                  {result.sources.map((s: Source, i) => (
                    <a
                      key={i}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start gap-3 px-3 py-2.5 rounded-xl transition-all duration-150"
                      style={{ border: '1px solid transparent', textDecoration: 'none' }}
                      onMouseEnter={e => {
                        const el = e.currentTarget as HTMLElement
                        el.style.background = 'var(--amber-glow-2)'
                        el.style.borderColor = 'rgba(245,158,11,0.12)'
                      }}
                      onMouseLeave={e => {
                        const el = e.currentTarget as HTMLElement
                        el.style.background = 'transparent'
                        el.style.borderColor = 'transparent'
                      }}
                    >
                      <span className="text-xs mono pt-0.5 shrink-0 w-7 text-right" style={{ color: 'var(--amber)' }}>
                        [{String(i + 1).padStart(2, '0')}]
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate" style={{ color: 'var(--text-1)' }}>
                          {s.title || s.url}
                        </p>
                        <p className="text-[10px] mt-0.5 truncate mono" style={{ color: 'var(--text-4)' }}>
                          {s.url}
                        </p>
                      </div>
                      <ArrowUpRight
                        size={11}
                        className="shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        style={{ color: 'var(--text-4)' }}
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Agent Trace */}
            {result.trace && result.trace.length > 0 && (
              <div className="card overflow-hidden">
                <button
                  onClick={() => setShowTrace(t => !t)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left transition-colors"
                  style={{ color: 'inherit' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.015)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                >
                  <div className="flex items-center gap-2">
                    <Network size={12} style={{ color: 'var(--amber)' }} />
                    <span className="text-sm font-semibold text-white">Agent Run Log</span>
                    <span className="badge-neutral mono" style={{ fontSize: '10px' }}>
                      {result.trace.length} steps
                    </span>
                  </div>
                  {showTrace
                    ? <ChevronUp size={13} style={{ color: 'var(--text-4)' }} />
                    : <ChevronDown size={13} style={{ color: 'var(--text-4)' }} />
                  }
                </button>
                {showTrace && (
                  <div className="px-5 pb-5 space-y-1.5" style={{ borderTop: '1px solid var(--border)' }}>
                    {result.trace.map((entry: TraceEntry, i) => (
                      <div key={`${entry.step}-${i}`} className="agent-log-entry mt-2">
                        <span className="mono text-xs shrink-0 pt-0.5 w-6 text-center" style={{ color: 'var(--amber)' }}>
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-white mb-0.5 capitalize mono">
                            {entry.step.replace(/_/g, ' ')}
                          </p>
                          <p className="text-xs" style={{ color: 'var(--text-2)' }}>{entry.summary}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Feedback / Refine */}
            <div className="card overflow-hidden">
              <button
                onClick={() => setShowFeedback(f => !f)}
                className="w-full flex items-center justify-between px-5 py-4 text-left transition-colors"
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.015)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
              >
                <div className="flex items-center gap-2">
                  <CornerDownRight size={12} style={{ color: 'var(--amber)' }} />
                  <span className="text-sm font-semibold text-white">Refine this report</span>
                  <span className="badge-violet" style={{ fontSize: '10px', padding: '2px 8px' }}>
                    Human-in-the-loop
                  </span>
                </div>
                {showFeedback
                  ? <ChevronUp size={13} style={{ color: 'var(--text-4)' }} />
                  : <ChevronDown size={13} style={{ color: 'var(--text-4)' }} />
                }
              </button>
              {showFeedback && (
                <div className="px-5 pb-5" style={{ borderTop: '1px solid var(--border)' }}>
                  <p className="text-xs mb-3 mt-4" style={{ color: 'var(--text-3)' }}>
                    Describe what to change. The Refiner agent will rewrite the report based on your exact instructions.
                  </p>
                  <textarea
                    id="feedback-textarea"
                    value={feedback}
                    onChange={e => setFeedback(e.target.value)}
                    placeholder="e.g. Expand the statistics section, add more 2024 developments, include ethical implications…"
                    className="research-input px-4 py-3 text-sm resize-none w-full"
                    style={{ height: '96px', borderRadius: '10px' }}
                  />
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs mono" style={{ color: 'var(--text-4)' }}>
                      {feedback.length} chars
                    </span>
                    <button
                      id="submit-feedback-btn"
                      onClick={handleFeedback}
                      disabled={!feedback.trim() || stage === 'refining'}
                      className="btn-primary text-xs"
                      style={{ padding: '8px 16px' }}
                    >
                      {stage === 'refining' ? (
                        <>
                          <div className="flex gap-0.5">
                            <div className="typing-dot" />
                            <div className="typing-dot" />
                            <div className="typing-dot" />
                          </div>
                          Refining…
                        </>
                      ) : (
                        <><Sparkles size={11} />Refine Report</>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Idle State ── */}
        {stage === 'idle' && (
          <div className="mt-12 animate-float-in">
            {/* Example queries */}
            <div
              className="rounded-2xl p-6"
              style={{ background: 'var(--bg-1)', border: '1px solid var(--border)' }}
            >
              <div className="flex items-center gap-2 mb-4">
                <Search size={13} style={{ color: 'var(--amber)' }} />
                <span className="text-xs font-semibold uppercase tracking-widest mono" style={{ color: 'var(--text-3)' }}>
                  Example Topics
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {EXAMPLES.map(ex => (
                  <button
                    key={ex}
                    onClick={() => setTopic(ex)}
                    className="badge-neutral"
                    style={{ padding: '5px 12px', fontSize: '12px' }}
                  >
                    {ex}
                  </button>
                ))}
              </div>

              <div className="divider my-5" />

              {/* Pipeline info */}
              <div className="grid grid-cols-4 gap-3">
                {PIPELINE_STEPS.map(({ label, icon: Icon, color, desc }) => (
                  <div key={label} className="text-center">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2"
                      style={{ background: `${color}10`, border: `1px solid ${color}20` }}
                    >
                      <Icon size={15} style={{ color }} />
                    </div>
                    <div className="text-[11px] font-semibold text-white mb-0.5">{label}</div>
                    <div className="text-[10px] mono leading-tight" style={{ color: 'var(--text-4)' }}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
