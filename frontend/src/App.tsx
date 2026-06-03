import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import HomePage from './pages/HomePage'
import ResearchPage from './pages/ResearchPage'
import HistoryPage from './pages/HistoryPage'
import Navbar from './components/Navbar'

export default function App() {
  return (
    <div className="min-h-screen" style={{ background: '#060611' }}>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(15, 14, 30, 0.95)',
            color: '#e2e8f0',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            backdropFilter: 'blur(12px)',
            borderRadius: '12px',
            fontSize: '13px',
            fontFamily: 'Inter, sans-serif',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          },
          success: {
            iconTheme: { primary: '#a78bfa', secondary: '#060611' },
          },
          error: {
            iconTheme: { primary: '#f87171', secondary: '#060611' },
          },
        }}
      />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/research" element={<ResearchPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </main>
    </div>
  )
}
