import { useEffect, useState } from 'react'
import { Clock, Search, Download, Database, FileText, ChevronRight, BookOpen } from 'lucide-react'
import { getHistory, downloadReport } from '../utils/api'
import { Session } from '../types'
import { useNavigate } from 'react-router-dom'

export default function HistoryPage() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    getHistory()
      .then(setSessions)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-black text-white mb-2 tracking-tight">
            Research <span className="gradient-text">History</span>
          </h1>
          <p className="text-gray-500">Past sessions stored in ChromaDB vector memory</p>
        </div>
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass rounded-2xl p-6">
              <div className="skeleton h-4 w-1/3 rounded-lg mb-3" />
              <div className="skeleton h-3 w-3/4 rounded-lg mb-2" />
              <div className="skeleton h-3 w-1/2 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 relative">
      {/* Background orb */}
      <div className="orb w-[400px] h-[400px] bg-blue-700 -top-32 -right-32 animate-pulse-glow" />

      {/* Header */}
      <div className="flex items-start justify-between mb-10 flex-wrap gap-4">
        <div>
          <h1 className="text-4xl font-black text-white mb-2 tracking-tight">
            Research <span className="gradient-text">History</span>
          </h1>
          <p className="text-gray-500 flex items-center gap-2 text-sm">
            <Database size={13} className="text-purple-400" />
            {sessions.length} session{sessions.length !== 1 ? 's' : ''} stored in ChromaDB vector memory
          </p>
        </div>
        <button
          id="new-research-btn"
          onClick={() => navigate('/research')}
          className="btn-primary flex items-center gap-2 px-5 py-3 text-sm"
        >
          <Search size={15} />
          New Research
        </button>
      </div>

      {/* Stats */}
      {sessions.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { icon: BookOpen, label: 'Total Sessions', value: sessions.length, color: '#a78bfa' },
            { icon: Clock, label: 'Latest Research', value: sessions[0] ? new Date(sessions[0].timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—', color: '#60a5fa' },
            { icon: Database, label: 'Memory Store', value: 'ChromaDB', color: '#34d399' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Icon size={13} style={{ color }} />
                <span className="text-xs text-gray-600">{label}</span>
              </div>
              <div className="text-xl font-bold text-white">{value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {sessions.length === 0 ? (
        <div className="text-center py-24 animate-float-up">
          <div className="w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(139, 92, 246, 0.06)', border: '1px solid rgba(139, 92, 246, 0.12)' }}>
            <Clock size={36} className="text-purple-400 opacity-40" />
          </div>
          <h3 className="text-white font-semibold text-lg mb-2">No research sessions yet</h3>
          <p className="text-gray-600 text-sm mb-8 max-w-sm mx-auto">
            Completed research sessions will appear here, stored in ChromaDB for semantic retrieval in future sessions.
          </p>
          <button
            onClick={() => navigate('/research')}
            className="btn-primary flex items-center gap-2 px-6 py-3 text-sm mx-auto"
          >
            <Search size={15} />
            Start your first research
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session, i) => (
            <div
              key={session.session_id}
              className="glass group rounded-2xl p-5 hover:border-purple-500/15 transition-all duration-300 cursor-default animate-float-up"
              style={{ animationDelay: `${i * 0.04}s` }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 30px rgba(139, 92, 246, 0.1)'
                ;(e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.boxShadow = ''
                ;(e.currentTarget as HTMLElement).style.background = ''
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  {/* Session index */}
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.15)' }}>
                    <FileText size={13} className="text-purple-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white text-sm mb-1.5 truncate group-hover:text-purple-100 transition-colors">
                      {session.topic}
                    </h3>
                    {session.preview && (
                      <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 mb-2">{session.preview}</p>
                    )}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <Clock size={10} className="text-gray-600" />
                        <span className="text-gray-600 text-[10px]">
                          {new Date(session.timestamp).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
                        Completed
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => downloadReport(session.session_id)}
                    className="btn-secondary flex items-center gap-1.5 px-3 py-2 text-xs"
                    title="Download report"
                  >
                    <Download size={12} />
                    <span className="hidden sm:inline">Download</span>
                  </button>
                  <ChevronRight size={14} className="text-gray-700 group-hover:text-gray-500 transition-colors" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
