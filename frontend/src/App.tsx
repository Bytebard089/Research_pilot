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
            background: '#141929',
            color: '#f0f2f8',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            borderRadius: '12px',
            fontSize: '13px',
            fontFamily: 'Inter, sans-serif',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
          },
          success: {
            iconTheme: { primary: '#f59e0b', secondary: '#141929' },
          },
          error: {
            iconTheme: { primary: '#f87171', secondary: '#141929' },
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
