import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import HomePage from './pages/HomePage'
import ResearchPage from './pages/ResearchPage'
import HistoryPage from './pages/HistoryPage'
import Navbar from './components/Navbar'

export default function App() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-3)',
            color: 'var(--text-1)',
            border: '1px solid var(--border-2)',
            borderRadius: '10px',
            fontSize: '13px',
            fontFamily: '"Inter", sans-serif',
            boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
            letterSpacing: '-0.01em',
          },
          success: {
            iconTheme: { primary: 'var(--amber)', secondary: 'var(--bg-3)' },
          },
          error: {
            iconTheme: { primary: '#f87171', secondary: 'var(--bg-3)' },
          },
        }}
      />
      <Navbar />
      <main>
        <Routes>
          <Route path="/"         element={<HomePage />} />
          <Route path="/research" element={<ResearchPage />} />
          <Route path="/history"  element={<HistoryPage />} />
        </Routes>
      </main>
    </div>
  )
}
