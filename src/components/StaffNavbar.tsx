import React from 'react'
import { motion } from 'framer-motion'
import { Monitor, History, Tv, LogOut, Sun, Moon, ShieldCheck, ArrowLeft } from 'lucide-react'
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
    <header className="fixed top-3 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <div className={`pointer-events-auto flex items-center justify-between gap-2 sm:gap-4 p-1.5 rounded-full backdrop-blur-2xl transition-all duration-300 max-w-full overflow-x-auto ${
        isDark 
          ? 'bg-[#0B101B]/90 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.7)]' 
          : 'bg-white/90 border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.12)]'
      }`}>
        
        {/* Left: Clinic Brand & Staff Indicator */}
        <div className="flex items-center gap-2 pl-3 pr-1 shrink-0">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
          <div className="flex flex-col">
            <span className={`text-[11px] font-black tracking-wider uppercase ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {clinic.name}
            </span>
            <span className="text-[9px] font-extrabold text-emerald-400 uppercase tracking-widest flex items-center gap-1">
              <ShieldCheck className="w-2.5 h-2.5" /> Staff Portal
            </span>
          </div>
        </div>

        {/* Center: 3 Staff Switcher Pills */}
        <div className={`flex items-center gap-1 p-1 rounded-full shrink-0 ${isDark ? 'bg-black/40' : 'bg-slate-100/80'}`}>
          <button
            onClick={() => setActiveView('reception')}
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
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
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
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
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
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

        {/* Right Actions: Theme Toggle & Lock/Exit */}
        <div className="flex items-center gap-1.5 shrink-0 pr-1">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className={`p-2 rounded-full transition-all duration-300 shrink-0 ${
              isDark 
                ? 'bg-white/5 hover:bg-white/10 text-amber-300 border border-white/10' 
                : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-xs'
            }`}
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-600" />
            )}
          </button>

          {/* Lock / Exit Terminal */}
          <button
            onClick={logoutStaff}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 ${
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
