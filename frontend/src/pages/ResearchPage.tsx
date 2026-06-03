import { useState } from 'react'
import {
  Search, Download, RefreshCw, ExternalLink, AlertCircle,
  CheckCircle2, Globe, FileText, Brain, Sparkles, ChevronDown, ChevronUp,
  ArrowRight, FileDown, Cpu
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import toast from 'react-hot-toast'
import { startResearch, submitFeedback, downloadReport } from '../utils/api'
import { ResearchResponse, Source, TraceEntry } from '../types'

type Stage = 'idle' | 'searching' | 'fetching' | 'extracting' | 'generating' | 'done' | 'refining' | 'refined' | 'error'

const PIPELINE_STEPS = [
  { key: 'searching', label: 'Web Search', icon: Globe, desc: 'Querying 5 searches across the web via Tavily' },
  { key: 'fetching', label: 'Fetching Sources', icon: FileText, desc: 'Fetching content from top 8 sources (HTML + PDF)' },
  { key: 'extracting', label: 'Extracting Insights', icon: Brain, desc: 'LLM extracting key findings from each source' },
  { key: 'generating', label: 'Generating Report', icon: Sparkles, desc: 'Composing comprehensive cited Markdown report' },
]

const STAGE_LABELS: Record<Stage, string> = {
  idle: '',
  searching: 'Searching the web...',
  fetching: 'Fetching source content...',
  extracting: 'Extracting key insights...',
  generating: 'Generating your report...',
  done: 'Research complete',
  refining: 'Refining your report...',
  refined: 'Report successfully refined',
  error: 'Something went wrong'
}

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
    setStage('searching')
    setResult(null)
    setShowRefined(false)
    setShowTrace(false)
    setShowFeedback(false)

    let interval: any
    try {
      const stages: Stage[] = ['searching', 'fetching', 'extracting', 'generating']
      let stageIdx = 0
      interval = setInterval(() => {
        stageIdx++
        if (stageIdx < stages.length) setStage(stages[stageIdx])
      }, 8000)

      const res = await startResearch(topic)
      setResult(res)
      setStage('done')
      toast.success('Research complete!', { icon: '🎉' })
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
      setResult(res)
      setStage('refined')
      setShowRefined(true)
      setFeedback('')
      toast.success('Report refined!', { icon: '✨' })
    } catch (e: any) {
      setStage('done')
      toast.error(e.response?.data?.detail || 'Refinement failed')
    }
  }

  const activeReport = showRefined && result?.refined_report ? result.refined_report : result?.report

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 relative">
      {/* Background orbs */}
      <div className="orb w-[400px] h-[400px] bg-purple-700 -top-32 -right-32 animate-pulse-glow" />

      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-black text-white mb-2 tracking-tight">
          Research <span className="gradient-text">anything.</span>
        </h1>
        <p className="text-gray-500">
          ResearchPilot's agentic pipeline will search, fetch, analyze, and synthesize a complete cited report.
        </p>
      </div>

      {/* Search Box */}
      <div className="relative mb-8">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            <input
              type="text"
              id="research-topic-input"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !isProcessing && handleResearch()}
              placeholder="e.g. Large Language Models in healthcare, Quantum computing breakthroughs..."
              className="input-research pl-11 pr-4 py-4 text-sm"
              disabled={isProcessing}
            />
          </div>
          <button
            id="research-submit-btn"
            onClick={handleResearch}
            disabled={isProcessing}
            className="btn-primary flex items-center gap-2 px-7 py-4 text-sm shrink-0"
          >
            {isProcessing && stage !== 'refining' ? (
              <>
                <div className="flex gap-1">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
                Researching
              </>
            ) : (
              <>
                <Search size={16} />
                Research
              </>
            )}
          </button>
        </div>
      </div>

      {/* Pipeline Progress */}
      {(isProcessing || ['done', 'refined', 'error'].includes(stage)) && stage !== 'refining' && (
        <div className="glass rounded-2xl p-5 mb-8 animate-float-up">
          {/* Status row */}
          <div className="flex items-center justify-between mb-5">
            <div className={`status-badge ${stage === 'error' ? 'error' : ['done', 'refined'].includes(stage) ? 'success' : 'processing'}`}>
              {stage === 'error' ? (
                <AlertCircle size={14} />
              ) : ['done', 'refined'].includes(stage) ? (
                <CheckCircle2 size={14} />
              ) : (
                <Cpu size={14} className="animate-spin-slow" />
              )}
              {STAGE_LABELS[stage]}
            </div>
            {['done', 'refined'].includes(stage) && result && (
              <div className="text-xs text-gray-600">
                {result.sources?.length || 0} sources · {result.trace?.length || 0} pipeline steps
              </div>
            )}
          </div>

          {/* Step indicators */}
          <div className="grid grid-cols-4 gap-2">
            {PIPELINE_STEPS.map(({ key, label, icon: Icon, desc }) => {
              const stageOrder: Stage[] = ['searching', 'fetching', 'extracting', 'generating']
              const currentIdx = stageOrder.indexOf(stage as any)
              const thisIdx = stageOrder.indexOf(key as any)
              const isDone = (thisIdx < currentIdx) || ['done', 'refined'].includes(stage)
              const isActive = key === stage
              const isPending = thisIdx > currentIdx && !['done', 'refined'].includes(stage)

              return (
                <div key={key} className={`rounded-xl p-3 transition-all duration-500 ${
                  isDone ? 'bg-green-500/8 border border-green-500/15' :
                  isActive ? 'bg-purple-500/10 border border-purple-500/25' :
                  'bg-white/2 border border-white/5'
                }`}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      isDone ? 'bg-green-500/20' :
                      isActive ? 'bg-purple-500/20' :
                      'bg-white/5'
                    }`}>
                      {isDone ? (
                        <CheckCircle2 size={12} className="text-green-400" />
                      ) : isActive ? (
                        <Icon size={12} className="text-purple-400" />
                      ) : (
                        <Icon size={12} className="text-gray-600" />
                      )}
                    </div>
                    <span className={`text-xs font-semibold ${
                      isDone ? 'text-green-400' : isActive ? 'text-purple-300' : 'text-gray-600'
                    }`}>{label}</span>
                  </div>
                  {isActive && (
                    <p className="text-[10px] text-gray-500 leading-tight">{desc}</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Report Result Area */}
      {result && activeReport && (
        <div className="space-y-4 animate-float-up">
          {/* Report toolbar */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              {result.refined_report && (
                <div className="flex items-center glass rounded-lg p-1 gap-1">
                  <button
                    id="view-original-report-btn"
                    onClick={() => setShowRefined(false)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${!showRefined ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    Original
                  </button>
                  <button
                    id="view-refined-report-btn"
                    onClick={() => setShowRefined(true)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${showRefined ? 'bg-purple-500/20 text-purple-300' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    ✨ Refined
                  </button>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                id="download-report-btn"
                onClick={() => downloadReport(result.session_id, showRefined)}
                className="btn-secondary flex items-center gap-2 px-4 py-2 text-xs"
              >
                <FileDown size={13} />
                Download .md
              </button>
              <button
                onClick={() => { setShowFeedback(f => !f) }}
                className="btn-secondary flex items-center gap-2 px-4 py-2 text-xs"
              >
                <RefreshCw size={13} />
                Refine
              </button>
            </div>
          </div>

          {/* Refined banner */}
          {showRefined && result.refined_report && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium"
              style={{ background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.2)', color: '#c084fc' }}>
              <Sparkles size={13} />
              Showing AI-refined version based on your feedback
              <button onClick={() => setShowRefined(false)} className="ml-auto text-gray-500 hover:text-gray-300">
                View Original
              </button>
            </div>
          )}

          {/* Main report card */}
          <div className="glass-strong rounded-2xl overflow-hidden">
            {/* Report header bar */}
            <div className="px-6 py-4 flex items-center gap-3 border-b border-white/[0.06]"
              style={{ background: 'rgba(139, 92, 246, 0.04)' }}>
              <div className="w-2 h-2 rounded-full bg-purple-400" />
              <div className="w-2 h-2 rounded-full bg-blue-400" />
              <div className="w-2 h-2 rounded-full bg-green-400" />
              <span className="text-xs text-gray-600 ml-2 font-medium">research-report.md</span>
              <div className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs"
                style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <CheckCircle2 size={10} />
                Complete
              </div>
            </div>
            <div className="px-8 py-8 prose-research">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {activeReport}
              </ReactMarkdown>
            </div>
          </div>

          {/* Source list */}
          {result.sources && result.sources.length > 0 && (
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <ExternalLink size={14} className="text-blue-400" />
                <h3 className="text-sm font-semibold text-white">Sources</h3>
                <span className="ml-auto text-xs text-gray-600">{result.sources.length} references</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                {result.sources.map((s: Source, i) => (
                  <a
                    key={i}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 hover:bg-white/5"
                  >
                    <span className="text-purple-600 text-xs font-mono shrink-0 pt-0.5">{String(i + 1).padStart(2, '0')}</span>
                    <div className="min-w-0">
                      <p className="text-blue-400 group-hover:text-blue-300 text-xs font-medium leading-snug truncate">{s.title || s.url}</p>
                      <p className="text-gray-600 text-[10px] mt-0.5 truncate">{s.url}</p>
                    </div>
                    <ArrowRight size={12} className="text-gray-700 group-hover:text-gray-500 shrink-0 mt-1 ml-auto transition-transform group-hover:translate-x-0.5" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Run Trace (collapsible) */}
          {result.trace && result.trace.length > 0 && (
            <div className="glass rounded-2xl overflow-hidden">
              <button
                onClick={() => setShowTrace(t => !t)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-white/3 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Cpu size={14} className="text-purple-400" />
                  <span className="text-sm font-semibold text-white">Agent Run Trace</span>
                  <span className="text-xs text-gray-600">{result.trace.length} steps</span>
                </div>
                {showTrace ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
              </button>
              {showTrace && (
                <div className="px-5 pb-5 space-y-2 border-t border-white/[0.06]">
                  <div className="mt-4 space-y-2">
                    {result.trace.map((entry: TraceEntry, i) => (
                      <div key={`${entry.step}-${i}`}
                        className="flex items-start gap-3 p-3 rounded-xl"
                        style={{ background: 'rgba(139, 92, 246, 0.04)', border: '1px solid rgba(139, 92, 246, 0.08)' }}>
                        <span className="text-purple-500 text-xs font-mono shrink-0 pt-0.5">{String(i + 1).padStart(2, '0')}</span>
                        <div>
                          <p className="text-white text-xs font-semibold mb-0.5 capitalize">{entry.step.replace(/_/g, ' ')}</p>
                          <p className="text-gray-500 text-xs">{entry.summary}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Feedback Section (collapsible) */}
          <div className="glass rounded-2xl overflow-hidden">
            <button
              onClick={() => setShowFeedback(f => !f)}
              className="w-full flex items-center justify-between p-5 text-left hover:bg-white/3 transition-colors"
            >
              <div className="flex items-center gap-2">
                <RefreshCw size={14} className="text-purple-400" />
                <span className="text-sm font-semibold text-white">Refine this report</span>
                <span className="text-xs text-gray-600">Provide feedback to improve</span>
              </div>
              {showFeedback ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
            </button>
            {showFeedback && (
              <div className="px-5 pb-5 border-t border-white/[0.06]">
                <p className="text-gray-500 text-xs mt-4 mb-3">Tell the AI what to improve, expand, or change. It will regenerate the report using your exact instructions.</p>
                <textarea
                  id="feedback-textarea"
                  value={feedback}
                  onChange={e => setFeedback(e.target.value)}
                  placeholder="e.g. Add more recent data from 2024, include a section on ethical implications, expand the statistics section..."
                  className="input-research w-full px-4 py-3 text-sm resize-none h-28"
                />
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-gray-600">{feedback.length} characters</span>
                  <button
                    id="submit-feedback-btn"
                    onClick={handleFeedback}
                    disabled={!feedback.trim() || stage === 'refining'}
                    className="btn-primary flex items-center gap-2 px-5 py-2.5 text-xs"
                  >
                    {stage === 'refining' ? (
                      <>
                        <div className="flex gap-0.5">
                          <div className="typing-dot" />
                          <div className="typing-dot" />
                          <div className="typing-dot" />
                        </div>
                        Refining...
                      </>
                    ) : (
                      <>
                        <Sparkles size={13} />
                        Refine Report
                      </>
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
        <div className="mt-16 text-center animate-float-up">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.15)' }}>
            <Search size={32} className="text-purple-400 opacity-60" />
          </div>
          <h3 className="text-gray-600 font-medium mb-2">Ready to research</h3>
          <p className="text-gray-700 text-sm max-w-md mx-auto">
            Enter any topic above. Our agentic pipeline will autonomously gather and synthesize a comprehensive research report in under 60 seconds.
          </p>
          <div className="mt-6 flex items-center justify-center flex-wrap gap-2">
            {[
              'Large Language Models',
              'Quantum computing',
              'CRISPR gene editing',
              'Transformer architecture',
            ].map(example => (
              <button
                key={example}
                onClick={() => { setTopic(example); }}
                className="tech-badge cursor-pointer text-xs"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
