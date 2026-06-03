import { useEffect, useState } from 'react'
import { Clock, Search, Download, Database, FileText, ChevronRight, BookOpen, Terminal } from 'lucide-react'
import { getHistory, downloadReport } from '../utils/api'
import { Session } from '../types'
import { useNavigate } from 'react-router-dom'

export default function HistoryPage() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading]   = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    getHistory().then(setSessions).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="relative min-h-screen" style={{ background: 'var(--bg)' }}>
        <div className="line-grid fixed inset-0 pointer-events-none" style={{ opacity: 0.4 }} />
        <div className="max-w-3xl mx-auto px-5 py-10 relative z-10">
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-2">
              <Database size={13} style={{ color: 'var(--teal-dim)' }} />
              <span className="text-xs mono font-semibold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>Session Memory</span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Research <span style={{ color: 'var(--amber)' }}>History</span>
            </h1>
          </div>
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card p-5" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="skeleton h-3.5 w-1/3 mb-3" />
                <div className="skeleton h-3 w-2/3 mb-2" />
                <div className="skeleton h-3 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen" style={{ background: 'var(--bg)' }}>
      <div className="line-grid fixed inset-0 pointer-events-none" style={{ opacity: 0.4 }} />
      <div className="orb-teal w-[500px] h-[400px] top-[-100px] left-[-100px]" style={{ opacity: 0.6 }} />

      <div className="relative z-10 max-w-3xl mx-auto px-5 py-10">

        {/* ── Header ── */}
        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Database size={13} style={{ color: 'var(--teal-dim)' }} />
              <span className="text-xs mono font-semibold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>
                Session Memory
              </span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight mb-1.5">
              Research <span style={{ color: 'var(--amber)' }}>History</span>
            </h1>
            <div className="flex items-center gap-2 text-xs mono" style={{ color: 'var(--text-3)' }}>
              <span style={{ color: 'var(--teal-dim)' }}>●</span>
              {sessions.length} session{sessions.length !== 1 ? 's' : ''} · ChromaDB vector store
            </div>
          </div>
          <button
            id="new-research-btn"
            onClick={() => navigate('/research')}
            className="btn-primary text-[13px]"
          >
            <Terminal size={13} />
            New Research
          </button>
        </div>

        {/* ── Stats ── */}
        {sessions.length > 0 && (
          <div className="grid grid-cols-3 gap-2.5 mb-8">
            {[
              { icon: BookOpen, label: 'Total Sessions',   value: String(sessions.length),   color: 'var(--amber)' },
              {
                icon: Clock,
                label: 'Most Recent',
                value: sessions[0]
                  ? new Date(sessions[0].timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                  : '—',
                color: 'var(--teal-dim)',
              },
              { icon: Database, label: 'Memory Backend',   value: 'ChromaDB',                color: 'var(--violet)' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="card p-4">
                <div className="flex items-center gap-1.5 mb-2.5">
                  <Icon size={11} style={{ color }} />
                  <span className="text-[10px] mono uppercase tracking-wider" style={{ color: 'var(--text-4)' }}>{label}</span>
                </div>
                <div className="text-lg font-bold text-white mono">{value}</div>
              </div>
            ))}
          </div>
        )}

        {/* ── Empty State ── */}
        {sessions.length === 0 ? (
          <div className="text-center py-24 animate-float-in">
            <div
              className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center"
              style={{ background: 'var(--amber-glow-2)', border: '1px solid rgba(245,158,11,0.12)' }}
            >
              <Clock size={30} style={{ color: 'var(--amber)', opacity: 0.45 }} />
            </div>
            <h3 className="text-base font-semibold text-white mb-2">No sessions stored yet</h3>
            <p className="text-sm mb-8 max-w-sm mx-auto" style={{ color: 'var(--text-3)' }}>
              Research sessions are persisted in ChromaDB with semantic vector embeddings for context retrieval in future runs.
            </p>
            <button
              onClick={() => navigate('/research')}
              className="btn-primary mx-auto"
            >
              <Search size={13} />
              Start your first research
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {sessions.map((session, i) => (
              <div
                key={session.session_id}
                className="card p-4 animate-float-in cursor-default"
                style={{ animationDelay: `${i * 0.04}s` }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLElement
                  el.style.borderColor = 'rgba(245,158,11,0.14)'
                  el.style.background = 'var(--bg-2)'
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLElement
                  el.style.borderColor = 'var(--border)'
                  el.style.background = 'var(--bg-1)'
                }}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: 'var(--amber-glow-2)', border: '1px solid rgba(245,158,11,0.15)' }}
                  >
                    <FileText size={13} style={{ color: 'var(--amber)' }} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-white mb-1 truncate">{session.topic}</h3>
                    {session.preview && (
                      <p
                        className="text-xs leading-relaxed mb-2 line-clamp-2"
                        style={{ color: 'var(--text-2)' }}
                      >
                        {session.preview}
                      </p>
                    )}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <Clock size={10} style={{ color: 'var(--text-4)' }} />
                        <span className="text-[10px] mono" style={{ color: 'var(--text-4)' }}>
                          {new Date(session.timestamp).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <div className="badge-teal" style={{ fontSize: '10px', padding: '2px 8px' }}>
                        Completed
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => downloadReport(session.session_id)}
                      className="btn-icon"
                      title="Download report"
                    >
                      <Download size={13} />
                    </button>
                    <ChevronRight
                      size={14}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: 'var(--text-4)' }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
