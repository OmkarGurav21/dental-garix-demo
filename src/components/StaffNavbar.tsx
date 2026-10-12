import React from 'react'
import { motion } from 'framer-motion'
import { Monitor, History, Tv, LogOut, Sun, Moon, ShieldCheck } from 'lucide-react'
import { useQueue } from '../context/QueueContext'

export const StaffNavbar: React.FC = () => {
  const { 
    clinic, 
    isDark, 
    toggleTheme, 
    activeView, 
    setActiveView, 
    logoutStaff,
    isStaffAuthenticated 
  } = useQueue()

  // Only render when staff is authenticated and on a staff screen
  if (!isStaffAuthenticated || activeView === 'patient') {
    return null
  }

  return (
    <header className={`sticky top-0 left-0 right-0 z-30 w-full backdrop-blur-xl border-b transition-colors duration-300 ${
      isDark 
        ? 'bg-[#080B10]/95 border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.5)]' 
        : 'bg-white/95 border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.06)]'
    }`}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
        
        {/* Left: Clinic Brand & Staff Indicator */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
          <div className="flex items-center gap-2">
            <span className={`text-xs font-black tracking-wider uppercase ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {clinic.name}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[9px] font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest">
              <ShieldCheck className="w-2.5 h-2.5" /> Staff Portal
            </span>
          </div>
        </div>

        {/* Center: 3 Staff Switcher Tabs */}
        <div className={`flex items-center gap-1 p-1 rounded-full shrink-0 ${isDark ? 'bg-black/40 border border-white/5' : 'bg-slate-100 border border-slate-200/60'}`}>
          <button
            onClick={() => setActiveView('reception')}
            className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
              activeView === 'reception'
                ? isDark ? 'text-white' : 'text-slate-900'
                : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {activeView === 'reception' && (
              <motion.div
                layoutId="activeStaffTab"
                className={`absolute inset-0 rounded-full ${
                  isDark ? 'bg-cyan-500/20 border border-cyan-400/30' : 'bg-white shadow-xs border border-slate-200'
                }`}
                transition={{ type: 'spring', duration: 0.5 }}
              />
            )}
            <Monitor className="w-3.5 h-3.5 relative z-10 text-cyan-400" />
            <span className="relative z-10 hidden sm:inline">Reception Desk</span>
          </button>

          <button
            onClick={() => setActiveView('records')}
            className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
              activeView === 'records'
                ? isDark ? 'text-white' : 'text-slate-900'
                : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {activeView === 'records' && (
              <motion.div
                layoutId="activeStaffTab"
                className={`absolute inset-0 rounded-full ${
                  isDark ? 'bg-cyan-500/20 border border-cyan-400/30' : 'bg-white shadow-xs border border-slate-200'
                }`}
                transition={{ type: 'spring', duration: 0.5 }}
              />
            )}
            <History className="w-3.5 h-3.5 relative z-10 text-cyan-400" />
            <span className="relative z-10 hidden sm:inline">Clinical Records</span>
          </button>

          <button
            onClick={() => setActiveView('tv')}
            className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
              activeView === 'tv'
                ? isDark ? 'text-white' : 'text-slate-900'
                : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {activeView === 'tv' && (
              <motion.div
                layoutId="activeStaffTab"
                className={`absolute inset-0 rounded-full ${
                  isDark ? 'bg-cyan-500/20 border border-cyan-400/30' : 'bg-white shadow-xs border border-slate-200'
                }`}
                transition={{ type: 'spring', duration: 0.5 }}
              />
            )}
            <Tv className="w-3.5 h-3.5 relative z-10 text-cyan-400" />
            <span className="relative z-10 hidden sm:inline">Waiting Room TV</span>
          </button>
        </div>

        {/* Right Actions: Theme Toggle & Lock Terminal */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className={`p-2 rounded-xl transition-all ${
              isDark 
                ? 'bg-white/5 hover:bg-white/10 text-amber-300 border border-white/10' 
                : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-xs'
            }`}
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
          </button>

          <button
            onClick={logoutStaff}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              isDark 
                ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20' 
                : 'bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200'
            }`}
            title="Lock terminal and return to patient mobile view"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lock Terminal</span>
          </button>
        </div>

      </div>
    </header>
  )
}
