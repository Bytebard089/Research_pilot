import { useState } from 'react'
import { Search, Download, RefreshCw, ExternalLink, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import toast from 'react-hot-toast'
import { startResearch, submitFeedback, downloadReport } from '../utils/api'
import { ResearchResponse, Source, TraceEntry } from '../types'

type Stage = 'idle' | 'searching' | 'fetching' | 'extracting' | 'generating' | 'done' | 'refining' | 'refined' | 'error'

const STAGE_LABELS: Record<Stage, string> = {
  idle: '',
  searching: 'Searching the web...',
  fetching: 'Fetching source content...',
  extracting: 'Extracting insights...',
  generating: 'Generating report...',
  done: 'Report ready',
  refining: 'Refining report...',
  refined: 'Report refined',
  error: 'Something went wrong'
}

export default function ResearchPage() {
  const [topic, setTopic] = useState('')
  const [stage, setStage] = useState<Stage>('idle')
  const [result, setResult] = useState<ResearchResponse | null>(null)
  const [feedback, setFeedback] = useState('')
  const [showRefined, setShowRefined] = useState(false)

  const handleResearch = async () => {
    if (!topic.trim()) return toast.error('Please enter a research topic')
    setStage('searching')
    setResult(null)
    setShowRefined(false)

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
      toast.success('Research complete!')
    } catch (e: any) {
      setStage('error')
      toast.error(e.response?.data?.detail || 'Research failed')
    } finally {
      if (interval) {
        clearInterval(interval)
      }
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
      toast.success('Report refined!')
    } catch (e: any) {
      setStage('done')
      toast.error(e.response?.data?.detail || 'Refinement failed')
    }
  }

  const activeReport = showRefined && result?.refined_report ? result.refined_report : result?.report

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold text-white mb-2">Research</h1>
      <p className="text-gray-400 mb-8">Enter any topic and ResearchPilot will autonomously generate a comprehensive cited report.</p>

      {/* Search Input */}
      <div className="flex gap-3 mb-8">
        <input
          type="text"
          value={topic}
          onChange={e => setTopic(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleResearch()}
          placeholder="e.g. Large Language Models in healthcare, Quantum computing applications..."
          className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-5 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-sky-500 transition-colors"
          disabled={['searching', 'fetching', 'extracting', 'generating', 'refining'].includes(stage)}
        />
        <button
          onClick={handleResearch}
          disabled={['searching', 'fetching', 'extracting', 'generating', 'refining'].includes(stage)}
          className="bg-sky-500 hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 py-4 rounded-xl transition-all flex items-center gap-2"
        >
          {['searching', 'fetching', 'extracting', 'generating'].includes(stage)
            ? <Loader2 size={18} className="animate-spin" />
            : <Search size={18} />
          }
          Research
        </button>
      </div>

      {/* Status */}
      {stage !== 'idle' && (
        <div className={`flex items-center gap-3 p-4 rounded-xl mb-6 ${
          stage === 'error' ? 'bg-red-500/10 border border-red-500/20' :
          ['done', 'refined'].includes(stage) ? 'bg-green-500/10 border border-green-500/20' :
          'bg-sky-500/10 border border-sky-500/20'
        }`}>
          {stage === 'error' ? <AlertCircle className="text-red-400" size={18} /> :
           ['done', 'refined'].includes(stage) ? <CheckCircle className="text-green-400" size={18} /> :
           <Loader2 className="text-sky-400 animate-spin" size={18} />}
          <span className={`text-sm font-medium ${
            stage === 'error' ? 'text-red-400' :
            ['done', 'refined'].includes(stage) ? 'text-green-400' :
            'text-sky-400'
          }`}>
            {STAGE_LABELS[stage]}
          </span>
        </div>
      )}

      {/* Pipeline steps */}
      {['searching', 'fetching', 'extracting', 'generating'].includes(stage) && (
        <div className="flex gap-2 mb-6 flex-wrap">
          {[
            { key: 'searching', label: 'Web Search' },
            { key: 'fetching', label: 'Fetching' },
            { key: 'extracting', label: 'Insights' },
            { key: 'generating', label: 'Report' },
          ].map(({ key, label }, i) => {
            const stages = ['searching', 'fetching', 'extracting', 'generating']
            const currentIdx = stages.indexOf(stage)
            const thisIdx = stages.indexOf(key)
            const isDone = thisIdx < currentIdx
            const isActive = thisIdx === currentIdx
            return (
              <div key={key} className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
                isDone ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                isActive ? 'bg-sky-500/10 border-sky-500/20 text-sky-400' :
                'bg-gray-800 border-gray-700 text-gray-500'
              }`}>
                {isDone ? <CheckCircle size={12} /> : isActive ? <Loader2 size={12} className="animate-spin" /> : <span className="w-3 h-3 rounded-full border border-current" />}
                {label}
              </div>
            )
          })}
        </div>
      )}

      {/* Report */}
      {result && activeReport && (
        <div className="space-y-6">
          {/* Controls */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              {result.refined_report && (
                <>
                  <button
                    onClick={() => setShowRefined(false)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${!showRefined ? 'bg-sky-500/20 text-sky-400' : 'text-gray-400 hover:text-white'}`}
                  >
                    Original
                  </button>
                  <button
                    onClick={() => setShowRefined(true)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${showRefined ? 'bg-sky-500/20 text-sky-400' : 'text-gray-400 hover:text-white'}`}
                  >
                    Refined
                  </button>
                </>
              )}
            </div>
            <button
              onClick={() => downloadReport(result.session_id, showRefined)}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
            >
              <Download size={14} />
              Download .md
            </button>
          </div>

          {/* Report content */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-8">
            <div className="prose-research">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {activeReport}
              </ReactMarkdown>
            </div>
          </div>

          {/* Run trace */}
          {result.trace && result.trace.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="font-semibold text-white mb-4">Run Trace</h3>
              <div className="space-y-3">
                {result.trace.map((entry: TraceEntry, i) => (
                  <div key={`${entry.step}-${i}`} className="flex items-start gap-3">
                    <span className="text-sky-500 text-xs font-mono mt-0.5">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <p className="text-white text-sm font-medium">{entry.step.replace('_', ' ')}</p>
                      <p className="text-gray-400 text-sm">{entry.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sources */}
          {result.sources && result.sources.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                <ExternalLink size={16} className="text-sky-400" />
                Sources ({result.sources.length})
              </h3>
              <div className="space-y-2">
                {result.sources.map((s: Source, i) => (
                  <a
                    key={i}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors group"
                  >
                    <span className="text-sky-600 text-xs font-mono mt-0.5">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <p className="text-sky-400 group-hover:text-sky-300 text-sm font-medium leading-snug">{s.title || s.url}</p>
                      <p className="text-gray-500 text-xs mt-0.5 truncate">{s.url}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Feedback */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
              <RefreshCw size={16} className="text-sky-400" />
              Refine this report
            </h3>
            <p className="text-gray-400 text-sm mb-4">Tell the AI what to improve, expand, or focus on differently.</p>
            <textarea
              value={feedback}
              onChange={e => setFeedback(e.target.value)}
              placeholder="e.g. Add more focus on recent developments, expand the statistics section, include more expert opinions..."
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-sky-500 transition-colors resize-none h-24 text-sm"
            />
            <button
              onClick={handleFeedback}
              disabled={!feedback.trim() || stage === 'refining'}
              className="mt-3 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-white font-medium px-5 py-2.5 rounded-lg text-sm transition-all flex items-center gap-2"
            >
              {stage === 'refining' ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              Refine Report
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
