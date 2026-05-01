import { NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatLastUpdated } from '../utils/aqiUtils';

export default function Navbar() {
  const { state, actions } = useApp();
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: '◉' },
    { path: '/search', label: 'Search', icon: '◎' },
    { path: '/analytics', label: 'Analytics', icon: '◈' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 border-b backdrop-blur-xl ${
      state.darkMode
        ? 'bg-slate-950/80 border-cyan-400/10'
        : 'bg-white/80 border-cyan-500/15'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-8 h-8 rounded-lg bg-cyan-400/20 border border-cyan-400/40 flex items-center justify-center">
                <span className="text-cyan-400 text-sm font-bold font-mono">AQ</span>
              </div>
              {state.currentData && !state.loading && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-slate-950 animate-pulse" />
              )}
            </div>
            <div>
              <span className={`font-display font-700 text-lg tracking-tight ${state.darkMode ? 'text-white' : 'text-slate-900'}`}>
                Air<span className="text-cyan-400">Pulse</span>
              </span>
              {state.lastUpdated && (
                <div className="text-xs font-mono text-slate-500">
                  Updated {formatLastUpdated(state.lastUpdated)}
                </div>
              )}
            </div>
          </div>

          {/* Nav Links */}
          <div className="hidden sm:flex items-center gap-1">
            {navItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-display font-medium tracking-wide transition-all duration-200 ${
                    isActive
                      ? 'text-cyan-400 bg-cyan-400/10'
                      : state.darkMode
                        ? 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                <span className="text-xs opacity-70">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Auto-refresh indicator */}
            {state.autoRefresh && (
              <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-md bg-green-400/10 border border-green-400/20">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs text-green-400 font-mono">LIVE</span>
              </div>
            )}

            {/* Mock data badge */}
            {state.isMockData && (
              <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-400/10 border border-amber-400/20">
                <span className="text-xs text-amber-400 font-mono">DEMO</span>
              </div>
            )}

            {/* Refresh button */}
            <button
              onClick={actions.refresh}
              disabled={state.loading}
              className={`p-2 rounded-lg transition-all duration-200 ${
                state.darkMode
                  ? 'text-slate-400 hover:text-cyan-400 hover:bg-cyan-400/10'
                  : 'text-slate-500 hover:text-cyan-600 hover:bg-cyan-50'
              } disabled:opacity-40`}
              title="Refresh data"
            >
              <svg className={`w-4 h-4 ${state.loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={actions.toggleDark}
              className={`p-2 rounded-lg transition-all duration-200 ${
                state.darkMode
                  ? 'text-slate-400 hover:text-amber-400 hover:bg-amber-400/10'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}
              title="Toggle theme"
            >
              {state.darkMode ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        <div className="sm:hidden flex gap-1 pb-2 overflow-x-auto scrollbar-thin">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-display font-medium transition-all duration-200 ${
                  isActive
                    ? 'text-cyan-400 bg-cyan-400/10'
                    : state.darkMode
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-slate-500 hover:text-slate-700'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
