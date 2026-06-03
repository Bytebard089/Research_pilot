import { useEffect, useState } from 'react'
import { Clock, Search, Download } from 'lucide-react'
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

  if (loading) return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="text-gray-400">Loading history...</div>
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Research History</h1>
          <p className="text-gray-400">Past research sessions stored in ChromaDB memory</p>
        </div>
        <button
          onClick={() => navigate('/research')}
          className="flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-all"
        >
          <Search size={14} />
          New Research
        </button>
      </div>

      {sessions.length === 0 ? (
        <div className="text-center py-20">
          <Clock className="text-gray-600 mx-auto mb-4" size={40} />
          <p className="text-gray-400">No research sessions yet</p>
          <p className="text-gray-600 text-sm mt-1">Start your first research to see history here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map(session => (
            <div key={session.session_id} className="glass rounded-xl p-6 hover:bg-white/5 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-white mb-1">{session.topic}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed line-clamp-2">{session.preview}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <Clock size={12} className="text-gray-500" />
                    <span className="text-gray-500 text-xs">
                      {new Date(session.timestamp).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => downloadReport(session.session_id)}
                  className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm transition-all shrink-0"
                >
                  <Download size={14} />
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
