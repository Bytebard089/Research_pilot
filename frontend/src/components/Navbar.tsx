import { Link, useLocation } from 'react-router-dom'
import { Search, History, Home, Cpu } from 'lucide-react'

export default function Navbar() {
  const location = useLocation()
  const links = [
    { to: '/',          label: 'Home',     icon: Home },
    { to: '/research',  label: 'Research', icon: Search },
    { to: '/history',   label: 'History',  icon: History },
  ]

  return (
    <nav className="navbar">
      <div className="max-w-7xl mx-auto px-5 h-[52px] flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group" style={{ textDecoration: 'none' }}>
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--amber-glow)', border: '1px solid var(--border-amber)' }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="2.5" fill="var(--amber)" />
              <path d="M7 1v2M7 11v2M1 7h2M11 7h2" stroke="var(--amber)" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
              <path d="M3.05 3.05l1.41 1.41M9.54 9.54l1.41 1.41M3.05 10.95l1.41-1.41M9.54 4.46l1.41-1.41"
                stroke="var(--amber)" strokeWidth="1.2" strokeLinecap="round" opacity="0.3"/>
            </svg>
          </div>
          <span className="text-[15px] font-bold tracking-tight text-white">
            Research<span style={{ color: 'var(--amber)' }}>Pilot</span>
          </span>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-0.5">
          {links.map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname === to
            return (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
                style={{
                  color: isActive ? 'var(--amber)' : 'var(--text-3)',
                  background: isActive ? 'var(--amber-glow-2)' : 'transparent',
                  border: `1px solid ${isActive ? 'rgba(245,158,11,0.15)' : 'transparent'}`,
                  textDecoration: 'none',
                }}
                onMouseEnter={e => {
                  if (!isActive) (e.currentTarget as HTMLElement).style.color = 'var(--text-2)'
                }}
                onMouseLeave={e => {
                  if (!isActive) (e.currentTarget as HTMLElement).style.color = 'var(--text-3)'
                }}
              >
                <Icon size={13} />
                {label}
              </Link>
            )
          })}
        </div>

        {/* Model badge */}
        <div
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
          style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--text-3)' }}
        >
          <Cpu size={11} style={{ color: 'var(--teal-dim)' }} />
          <span className="text-[11px] font-medium mono" style={{ color: 'var(--text-2)' }}>
            Llama-3.1 · Groq
          </span>
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse-amber"
            style={{ background: 'var(--teal-dim)', flexShrink: 0 }}
          />
        </div>
      </div>
    </nav>
  )
}
