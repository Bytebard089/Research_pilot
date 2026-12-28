import { useEffect } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Skim from './components/Skim'
import HomePage from './pages/HomePage'
import ReportPage from './pages/ReportPage'
import ReportsPage from './pages/ReportsPage'
import { useLibrary } from './useLibrary'

export default function App() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const library = useLibrary((id) => navigate(`/reports/${id}`))
  const home = pathname === '/'

  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <div className={`isolate flex min-h-dvh flex-col ${home ? 'bg-marker' : 'bg-desk'}`}>
      <Skim color={home ? '#fddf50' : '#e7e9ed'} />
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link to="/" className="inline-flex min-h-11 items-center text-lg font-extrabold">ResearchPilot</Link>
        <nav className="flex items-center gap-6">
          {library.run && !home && <Link to="/" className="btn-quiet">{library.run.error ? 'Report failed' : 'Writing…'}</Link>}
          <Link to="/reports" aria-current={pathname === '/reports' ? 'page' : undefined} className="btn-quiet decoration-transparent hover:decoration-current aria-[current]:decoration-current">
            Your reports{library.reports.length > 0 && ` (${library.reports.length})`}
          </Link>
        </nav>
      </header>
      {!library.saved && <p role="alert" className="mx-auto w-full max-w-6xl px-5 text-wrong sm:px-8">Your browser wouldn't save this. Download the report before you close the page.</p>}
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16 sm:px-8">
        <Routes>
          <Route path="/" element={<HomePage library={library} />} />
          <Route path="/reports" element={<ReportsPage library={library} />} />
          <Route path="/reports/:id" element={<ReportPage library={library} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
