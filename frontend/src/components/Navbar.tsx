import { Link, useLocation } from 'react-router-dom'
import { Search, History, Home } from 'lucide-react'

export default function Navbar() {
  const location = useLocation()
  const links = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/research', label: 'Research', icon: Search },
    { to: '/history', label: 'History', icon: History },
  ]

  return (
    <nav className="sticky top-0 z-50 border-b border-white/[0.06]"
      style={{ background: 'rgba(6, 6, 17, 0.85)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative w-8 h-8 flex items-center justify-center">
            <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 opacity-20 group-hover:opacity-30 transition-opacity" />
            <div className="absolute inset-0 rounded-lg border border-purple-500/30 group-hover:border-purple-400/50 transition-colors" />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="relative z-10">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                stroke="url(#navGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <defs>
                <linearGradient id="navGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#a78bfa" />
                  <stop offset="100%" stopColor="#60a5fa" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="flex items-baseline gap-0.5">
            <span className="text-lg font-bold text-white tracking-tight">Research</span>
            <span className="text-lg font-bold tracking-tight" style={{
              background: 'linear-gradient(135deg, #a78bfa, #60a5fa)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>Pilot</span>
          </div>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {links.map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname === to
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'text-purple-300'
                    : 'text-gray-400 hover:text-white'
                }`}
                style={isActive ? {
                  background: 'rgba(139, 92, 246, 0.12)',
                  border: '1px solid rgba(139, 92, 246, 0.2)'
                } : {
                  border: '1px solid transparent'
                }}
              >
                <Icon size={15} />
                {label}
              </Link>
            )
          })}
        </div>

        {/* Right badge */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
          style={{ background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.15)' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-gray-400 font-medium">Powered by Groq + LangGraph</span>
        </div>
      </div>
    </nav>
  )
}
