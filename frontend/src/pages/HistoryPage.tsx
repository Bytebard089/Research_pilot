import { useEffect, useState } from 'react'
import { Clock, Search, Download, Database, BookOpen, FileText, ChevronRight } from 'lucide-react'
import { getHistory, downloadReport } from '../utils/api'
import { Session } from '../types'
import { useNavigate } from 'react-router-dom'

export default function HistoryPage() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    getHistory().then(setSessions).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-white mb-1.5 tracking-tight">
            Research <span style={{ color: '#f59e0b' }}>History</span>
          </h1>
          <p className="text-sm" style={{ color: '#4a5570' }}>Sessions stored in ChromaDB vector memory</p>
        </div>
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-5">
              <div className="skeleton h-3.5 w-1/3 mb-3" />
              <div className="skeleton h-3 w-2/3 mb-2" />
              <div className="skeleton h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 relative" style={{ background: '#0a0d14' }}>
      {/* Ambient glow */}
      <div className="amber-glow w-[500px] h-[300px] -top-20 right-0 translate-x-1/2"
        style={{ background: 'radial-gradient(circle, rgba(20,184,166,0.06), transparent 70%)' }} />

      {/* Header */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black text-white mb-1.5 tracking-tight">
            Research <span style={{ color: '#f59e0b' }}>History</span>
          </h1>
          <div className="flex items-center gap-2 text-sm" style={{ color: '#4a5570' }}>
            <Database size={12} style={{ color: '#14b8a6' }} />
            {sessions.length} session{sessions.length !== 1 ? 's' : ''} · ChromaDB vector memory
          </div>
        </div>
        <button id="new-research-btn"
          onClick={() => navigate('/research')}
          className="btn-primary px-5 py-3 text-sm">
          <Search size={14} /> New Research
        </button>
      </div>

      {/* Stats */}
      {sessions.length > 0 && (
        <div className="grid grid-cols-3 gap-2 mb-8">
          {[
            { icon: BookOpen, label: 'Total Sessions', value: String(sessions.length), color: '#f59e0b' },
            { icon: Clock, label: 'Latest', value: sessions[0] ? new Date(sessions[0].timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—', color: '#14b8a6' },
            { icon: Database, label: 'Memory Store', value: 'ChromaDB', color: '#f59e0b' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card p-4">
              <div className="flex items-center gap-1.5 mb-2">
                <Icon size={11} style={{ color }} />
                <span className="text-xs" style={{ color: '#4a5570' }}>{label}</span>
              </div>
              <div className="text-base font-bold text-white">{value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {sessions.length === 0 ? (
        <div className="text-center py-24 animate-float-in">
          <div className="w-20 h-20 mx-auto mb-5 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.12)' }}>
            <Clock size={32} style={{ color: '#f59e0b', opacity: 0.4 }} />
          </div>
          <h3 className="text-base font-semibold text-white mb-2">No sessions yet</h3>
          <p className="text-sm mb-8 max-w-sm mx-auto" style={{ color: '#4a5570' }}>
            Research sessions are stored in ChromaDB with semantic embeddings for retrieval in future sessions.
          </p>
          <button onClick={() => navigate('/research')}
            className="btn-primary mx-auto px-6 py-3 text-sm">
            <Search size={14} /> Start your first research
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {sessions.map((session, i) => (
            <div key={session.session_id}
              className="card p-5 group cursor-default animate-float-in"
              style={{ animationDelay: `${i * 0.04}s` }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement
                el.style.borderColor = 'rgba(245,158,11,0.18)'
                el.style.background = 'rgba(245,158,11,0.02)'
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement
                el.style.borderColor = ''
                el.style.background = ''
              }}>
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)' }}>
                  <FileText size={13} style={{ color: '#f59e0b' }} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-white mb-1 truncate">{session.topic}</h3>
                  {session.preview && (
                    <p className="text-xs leading-relaxed mb-2 line-clamp-2" style={{ color: '#8892aa' }}>
                      {session.preview}
                    </p>
                  )}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <Clock size={10} style={{ color: '#4a5570' }} />
                      <span className="text-[10px]" style={{ color: '#4a5570' }}>
                        {new Date(session.timestamp).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <span className="tag-teal text-[10px]">Completed</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => downloadReport(session.session_id)}
                    className="btn-ghost px-3 py-2 text-xs">
                    <Download size={12} />
                    <span className="hidden sm:inline">Download</span>
                  </button>
                  <ChevronRight size={14} style={{ color: '#4a5570' }}
                    className="group-hover:opacity-100 opacity-0 transition-opacity" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
