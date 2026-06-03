import { Link, useLocation } from 'react-router-dom'
import { Search, History, Home, BookOpen } from 'lucide-react'

export default function Navbar() {
  const location = useLocation()
  const links = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/research', label: 'Research', icon: Search },
    { to: '/history', label: 'History', icon: History },
  ]

  return (
    <nav style={{
      background: 'rgba(10, 13, 20, 0.9)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)' }}>
            <BookOpen size={15} className="text-amber" style={{ color: '#f59e0b' }} />
          </div>
          <div className="flex items-baseline">
            <span className="text-[17px] font-bold text-white tracking-tight">Research</span>
            <span className="text-[17px] font-bold tracking-tight" style={{ color: '#f59e0b' }}>Pilot</span>
          </div>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-0.5">
          {links.map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname === to
            return (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                style={{
                  color: isActive ? '#f59e0b' : 'rgba(255,255,255,0.45)',
                  background: isActive ? 'rgba(245,158,11,0.08)' : 'transparent',
                  border: isActive ? '1px solid rgba(245,158,11,0.15)' : '1px solid transparent',
                }}
                onMouseEnter={e => {
                  if (!isActive) (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.8)'
                }}
                onMouseLeave={e => {
                  if (!isActive) (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.45)'
                }}
              >
                <Icon size={14} />
                {label}
              </Link>
            )
          })}
        </div>

        {/* Status */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
          style={{ background: 'rgba(20,184,166,0.07)', border: '1px solid rgba(20,184,166,0.15)', color: '#14b8a6' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" style={{ background: '#14b8a6' }} />
          <span className="font-medium">Llama 3.1 · Groq</span>
        </div>
      </div>
    </nav>
  )
}
