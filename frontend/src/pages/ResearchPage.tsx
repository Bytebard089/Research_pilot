import { useState } from 'react'
import {
  Search, Download, RefreshCw, ExternalLink, AlertCircle,
  CheckCircle2, Globe, FileText, Brain, Sparkles,
  ChevronDown, ChevronUp, Cpu, ArrowUpRight, Layers
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import toast from 'react-hot-toast'
import { startResearch, submitFeedback, downloadReport } from '../utils/api'
import { ResearchResponse, Source, TraceEntry } from '../types'

type Stage = 'idle' | 'searching' | 'fetching' | 'extracting' | 'generating' | 'done' | 'refining' | 'refined' | 'error'

const PIPELINE_STEPS = [
  { key: 'searching',  label: 'Web Search',        icon: Globe,      desc: '5 targeted Tavily queries, 12+ ranked sources' },
  { key: 'fetching',   label: 'Fetching Sources',   icon: FileText,   desc: 'Full HTML + PDF content extraction (8 sources)' },
  { key: 'extracting', label: 'Insight Extraction', icon: Brain,      desc: 'LLM scores relevance, extracts key findings' },
  { key: 'generating', label: 'Report Generation',  icon: Sparkles,   desc: 'Structured Markdown with citations' },
]

const STAGE_LABELS: Record<Stage, string> = {
  idle: '', searching: 'Searching the web…',
  fetching: 'Fetching source content…', extracting: 'Extracting insights via LLM…',
  generating: 'Generating research report…', done: 'Report ready',
  refining: 'Refining report…', refined: 'Report refined', error: 'An error occurred',
}

const EXAMPLES = [
  'Transformer architecture in NLP',
  'CRISPR gene editing 2024',
  'Quantum computing applications',
  'LLMs in medical diagnosis',
  'Multimodal AI models',
]

export default function ResearchPage() {
  const [topic, setTopic] = useState('')
  const [stage, setStage] = useState<Stage>('idle')
  const [result, setResult] = useState<ResearchResponse | null>(null)
  const [feedback, setFeedback] = useState('')
  const [showRefined, setShowRefined] = useState(false)
  const [showTrace, setShowTrace] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)

  const isProcessing = ['searching', 'fetching', 'extracting', 'generating', 'refining'].includes(stage)

  const handleResearch = async () => {
    if (!topic.trim()) return toast.error('Please enter a research topic')
    setStage('searching'); setResult(null); setShowRefined(false)
    setShowTrace(false); setShowFeedback(false)

    let interval: any
    try {
      const stages: Stage[] = ['searching', 'fetching', 'extracting', 'generating']
      let stageIdx = 0
      interval = setInterval(() => {
        stageIdx++
        if (stageIdx < stages.length) setStage(stages[stageIdx])
      }, 8000)

      const res = await startResearch(topic)
      setResult(res); setStage('done')
      toast.success('Report generated')
    } catch (e: any) {
      setStage('error')
      toast.error(e.response?.data?.detail || 'Research failed')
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
      toast.success('Report refined')
    } catch (e: any) {
      setStage('done')
      toast.error(e.response?.data?.detail || 'Refinement failed')
    }
  }

  const activeReport = showRefined && result?.refined_report ? result.refined_report : result?.report

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 relative" style={{ background: '#0a0d14' }}>
      {/* Ambient glow */}
      <div className="amber-glow w-[500px] h-[300px] -top-20 right-0 translate-x-1/2" />

      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black tracking-tight mb-1.5 text-white">
          Research <span style={{ color: '#f59e0b' }}>anything.</span>
        </h1>
        <p className="text-sm" style={{ color: '#4a5570' }}>
          The agentic pipeline will autonomously search, fetch, analyze, and synthesize a complete cited report.
        </p>
      </div>

      {/* Search bar */}
      <div className="flex gap-3 mb-8">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#4a5570' }} />
          <input
            id="research-topic-input"
            type="text"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !isProcessing && handleResearch()}
            placeholder="e.g. Transformer architecture in NLP, CRISPR gene editing breakthroughs..."
            className="research-input pl-11 pr-4 py-3.5 text-sm"
            disabled={isProcessing}
          />
        </div>
        <button
          id="research-submit-btn"
          onClick={handleResearch}
          disabled={isProcessing && stage !== 'refining'}
          className="btn-primary px-6 py-3.5 text-sm shrink-0"
        >
          {isProcessing && stage !== 'refining' ? (
            <>
              <div className="flex gap-0.5">
                <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
              </div>
              Working…
            </>
          ) : (
            <><Search size={14} /> Research</>
          )}
        </button>
      </div>

      {/* Pipeline Progress */}
      {(isProcessing || ['done', 'refined', 'error'].includes(stage)) && stage !== 'refining' && (
        <div className="card p-5 mb-8 animate-float-in">
          {/* Status bar */}
          <div className={`flex items-center justify-between px-4 py-2.5 rounded-xl mb-5 text-sm font-medium ${
            stage === 'error' ? 'status-error' :
            ['done', 'refined'].includes(stage) ? 'status-success' :
            'status-processing'
          }`}>
            <div className="flex items-center gap-2">
              {stage === 'error' ? (
                <AlertCircle size={14} />
              ) : ['done', 'refined'].includes(stage) ? (
                <CheckCircle2 size={14} />
              ) : (
                <Cpu size={14} className="animate-spin" style={{ animationDuration: '2s' }} />
              )}
              {STAGE_LABELS[stage]}
            </div>
            {['done', 'refined'].includes(stage) && result && (
              <span className="text-xs opacity-70">
                {result.sources?.length || 0} sources · {result.trace?.length || 0} steps
              </span>
            )}
          </div>

          {/* Step grid */}
          <div className="grid grid-cols-4 gap-2">
            {PIPELINE_STEPS.map(({ key, label, icon: Icon, desc }) => {
              const order: Stage[] = ['searching', 'fetching', 'extracting', 'generating']
              const ci = order.indexOf(stage as any)
              const ti = order.indexOf(key as any)
              const isDone = ti < ci || ['done', 'refined'].includes(stage)
              const isActive = key === stage

              return (
                <div key={key} className={`p-3 rounded-xl transition-all duration-400 ${
                  isDone ? '' : isActive ? '' : ''
                }`}
                  style={{
                    background: isDone ? 'rgba(20,184,166,0.06)' : isActive ? 'rgba(245,158,11,0.07)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${isDone ? 'rgba(20,184,166,0.18)' : isActive ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.05)'}`,
                  }}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                      style={{
                        background: isDone ? 'rgba(20,184,166,0.15)' : isActive ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.05)',
                      }}>
                      {isDone ? (
                        <CheckCircle2 size={12} style={{ color: '#14b8a6' }} />
                      ) : (
                        <Icon size={12} style={{ color: isActive ? '#f59e0b' : '#4a5570' }} />
                      )}
                    </div>
                    <span className="text-xs font-semibold truncate"
                      style={{ color: isDone ? '#14b8a6' : isActive ? '#f59e0b' : '#4a5570' }}>
                      {label}
                    </span>
                  </div>
                  {isActive && <p className="text-[10px] leading-tight" style={{ color: '#8892aa' }}>{desc}</p>}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Report ── */}
      {result && activeReport && (
        <div className="space-y-3 animate-float-in">

          {/* Toolbar */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5">
              {result.refined_report && (
                <div className="flex items-center p-0.5 gap-0.5 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <button id="view-original-report-btn"
                    onClick={() => setShowRefined(false)}
                    className="px-3 py-1.5 rounded-md text-xs font-medium transition-all"
                    style={{
                      background: !showRefined ? 'rgba(255,255,255,0.08)' : 'transparent',
                      color: !showRefined ? '#f0f2f8' : '#4a5570',
                    }}>
                    Original
                  </button>
                  <button id="view-refined-report-btn"
                    onClick={() => setShowRefined(true)}
                    className="px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5"
                    style={{
                      background: showRefined ? 'rgba(245,158,11,0.12)' : 'transparent',
                      color: showRefined ? '#f59e0b' : '#4a5570',
                    }}>
                    <Sparkles size={10} />
                    Refined
                  </button>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button id="download-report-btn"
                onClick={() => downloadReport(result.session_id, showRefined)}
                className="btn-ghost text-xs px-3 py-2">
                <Download size={12} /> Download .md
              </button>
              <button onClick={() => setShowFeedback(f => !f)}
                className="btn-ghost text-xs px-3 py-2">
                <RefreshCw size={12} /> Refine
              </button>
            </div>
          </div>

          {/* Refined notice */}
          {showRefined && result.refined_report && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs"
              style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)', color: '#f59e0b' }}>
              <Sparkles size={12} />
              Showing AI-refined version
              <button onClick={() => setShowRefined(false)} className="ml-auto text-xs hover:underline" style={{ color: '#8892aa' }}>
                Back to original
              </button>
            </div>
          )}

          {/* Report card — styled like a research document */}
          <div className="card-elevated rounded-2xl overflow-hidden">
            {/* Document chrome */}
            <div className="flex items-center justify-between px-5 py-3"
              style={{ background: 'rgba(245,158,11,0.04)', borderBottom: '1px solid rgba(245,158,11,0.08)' }}>
              <div className="flex items-center gap-3">
                <FileText size={13} style={{ color: '#f59e0b' }} />
                <span className="text-xs font-medium" style={{ color: '#8892aa' }}>
                  {topic || 'Research Report'}
                </span>
              </div>
              <div className="tag-teal">
                <CheckCircle2 size={10} />
                Generated
              </div>
            </div>
            {/* Report body */}
            <div className="px-7 py-8 report-prose">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{activeReport}</ReactMarkdown>
            </div>
          </div>

          {/* Sources */}
          {result.sources && result.sources.length > 0 && (
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-4">
                <ExternalLink size={13} style={{ color: '#f59e0b' }} />
                <h3 className="text-sm font-semibold text-white">References</h3>
                <span className="ml-auto text-xs" style={{ color: '#4a5570' }}>{result.sources.length} sources</span>
              </div>
              <div className="space-y-1">
                {result.sources.map((s: Source, i) => (
                  <a key={i} href={s.url} target="_blank" rel="noopener noreferrer"
                    className="group flex items-start gap-3 px-3 py-2.5 rounded-xl transition-all duration-200"
                    style={{ border: '1px solid transparent' }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLElement).style.background = 'rgba(245,158,11,0.04)'
                      ;(e.currentTarget as HTMLElement).style.borderColor = 'rgba(245,158,11,0.1)'
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.background = 'transparent'
                      ;(e.currentTarget as HTMLElement).style.borderColor = 'transparent'
                    }}>
                    <span className="text-xs font-mono pt-0.5 shrink-0" style={{ color: '#f59e0b' }}>
                      [{String(i + 1).padStart(2, '0')}]
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium truncate" style={{ color: '#d4dae8' }}>{s.title || s.url}</p>
                      <p className="text-[10px] mt-0.5 truncate" style={{ color: '#4a5570' }}>{s.url}</p>
                    </div>
                    <ArrowUpRight size={12} className="shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" style={{ color: '#4a5570' }} />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Agent Trace (collapsible) */}
          {result.trace && result.trace.length > 0 && (
            <div className="card overflow-hidden">
              <button onClick={() => setShowTrace(t => !t)}
                className="w-full flex items-center justify-between px-5 py-4 text-left transition-colors"
                style={{ color: 'inherit' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                <div className="flex items-center gap-2">
                  <Layers size={13} style={{ color: '#f59e0b' }} />
                  <span className="text-sm font-semibold text-white">Agent Run Trace</span>
                  <span className="text-xs" style={{ color: '#4a5570' }}>{result.trace.length} pipeline steps</span>
                </div>
                {showTrace ? <ChevronUp size={14} style={{ color: '#4a5570' }} /> : <ChevronDown size={14} style={{ color: '#4a5570' }} />}
              </button>
              {showTrace && (
                <div className="px-5 pb-5 space-y-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  {result.trace.map((entry: TraceEntry, i) => (
                    <div key={`${entry.step}-${i}`}
                      className="flex items-start gap-3 p-3 rounded-xl mt-2"
                      style={{ background: 'rgba(245,158,11,0.03)', border: '1px solid rgba(245,158,11,0.08)' }}>
                      <span className="text-xs font-mono shrink-0 pt-0.5" style={{ color: '#f59e0b' }}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white mb-0.5 capitalize">{entry.step.replace(/_/g, ' ')}</p>
                        <p className="text-xs" style={{ color: '#8892aa' }}>{entry.summary}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Feedback Section */}
          <div className="card overflow-hidden">
            <button onClick={() => setShowFeedback(f => !f)}
              className="w-full flex items-center justify-between px-5 py-4 text-left transition-colors"
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
              <div className="flex items-center gap-2">
                <RefreshCw size={13} style={{ color: '#f59e0b' }} />
                <span className="text-sm font-semibold text-white">Refine this report</span>
                <span className="text-xs" style={{ color: '#4a5570' }}>Human-in-the-loop</span>
              </div>
              {showFeedback ? <ChevronUp size={14} style={{ color: '#4a5570' }} /> : <ChevronDown size={14} style={{ color: '#4a5570' }} />}
            </button>
            {showFeedback && (
              <div className="px-5 pb-5" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <p className="text-xs mb-3 mt-4" style={{ color: '#8892aa' }}>
                  Describe what to expand, change, or focus on. The Refiner agent will rewrite the report based on your exact instructions.
                </p>
                <textarea
                  id="feedback-textarea"
                  value={feedback}
                  onChange={e => setFeedback(e.target.value)}
                  placeholder="e.g. Add more focus on recent 2024 developments, expand the statistics section, include ethical implications..."
                  className="research-input px-4 py-3 text-sm resize-none w-full"
                  style={{ height: '100px' }}
                />
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs" style={{ color: '#4a5570' }}>{feedback.length} chars</span>
                  <button id="submit-feedback-btn"
                    onClick={handleFeedback}
                    disabled={!feedback.trim() || stage === 'refining'}
                    className="btn-primary px-5 py-2.5 text-xs">
                    {stage === 'refining' ? (
                      <>
                        <div className="flex gap-0.5">
                          <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                        </div>
                        Refining…
                      </>
                    ) : (
                      <><Sparkles size={12} /> Refine Report</>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty state */}
      {stage === 'idle' && (
        <div className="mt-14 text-center animate-float-in">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.15)' }}>
            <Search size={26} style={{ color: '#f59e0b', opacity: 0.7 }} />
          </div>
          <h3 className="text-base font-semibold text-white mb-2">Ready to research</h3>
          <p className="text-sm mb-6 max-w-sm mx-auto" style={{ color: '#4a5570' }}>
            The agentic pipeline will autonomously gather and synthesize a cited research report in under 60 seconds.
          </p>
          <div className="flex items-center justify-center flex-wrap gap-2">
            {EXAMPLES.map(ex => (
              <button key={ex} onClick={() => setTopic(ex)} className="tag-neutral text-xs">
                {ex}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
