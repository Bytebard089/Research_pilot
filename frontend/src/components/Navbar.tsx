import { Link, useLocation } from 'react-router-dom'
import { Search, History, Home, Zap } from 'lucide-react'

export default function Navbar() {
  const location = useLocation()
  const links = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/research', label: 'Research', icon: Search },
    { to: '/history', label: 'History', icon: History },
  ]

  return (
    <nav className="border-b border-white/10 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-white">
          <Zap className="text-sky-400" size={22} />
          <span>Research<span className="text-sky-400">Pilot</span></span>
        </Link>
        <div className="flex items-center gap-1">
          {links.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                location.pathname === to
                  ? 'bg-sky-500/20 text-sky-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
