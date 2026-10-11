import React from 'react'
import { motion } from 'framer-motion'
import { Smartphone, Monitor, Tv, Moon, Sun, UserCheck, Shield, History } from 'lucide-react'
import { useQueue } from '../context/QueueContext'

export const DemoNavbar: React.FC = () => {
  const { clinic, isDark, toggleTheme, activeView, setActiveView, patientUser, logoutPatient } = useQueue()

  return (
    <header className="fixed top-3 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <div className={`pointer-events-auto flex items-center justify-between gap-2 sm:gap-3 p-1.5 rounded-full backdrop-blur-2xl transition-all duration-300 max-w-full overflow-x-auto ${
        isDark 
          ? 'bg-[#0E1524]/85 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)]' 
          : 'bg-white/85 border border-slate-200/80 shadow-[0_20px_50px_rgba(15,23,42,0.12)]'
      }`}>
        
        {/* Brand Pill */}
        <div className="flex items-center gap-2 pl-3 pr-1 shrink-0">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]" />
          <span className={`text-xs font-extrabold tracking-wider uppercase ${isDark ? 'text-white' : 'text-slate-900'}`}>
            GARIX <span className="text-cyan-400 font-semibold">OS</span>
          </span>
        </div>

        {/* 3-View Switcher Pills */}
        <div className={`flex items-center gap-1 p-1 rounded-full shrink-0 ${isDark ? 'bg-black/40' : 'bg-slate-100/80'}`}>
          <button
            onClick={() => setActiveView('patient')}
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
              activeView === 'patient'
                ? isDark ? 'text-white' : 'text-slate-900'
                : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {activeView === 'patient' && (
              <motion.div
                layoutId="activePill"
                className={`absolute inset-0 rounded-full ${isDark ? 'bg-cyan-500/20 border border-cyan-400/30' : 'bg-white shadow-xs border border-slate-200'}`}
                transition={{ type: 'spring', duration: 0.5 }}
              />
            )}
            <Smartphone className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10 hidden md:inline">Patient App</span>
          </button>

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
                layoutId="activePill"
                className={`absolute inset-0 rounded-full ${isDark ? 'bg-cyan-500/20 border border-cyan-400/30' : 'bg-white shadow-xs border border-slate-200'}`}
                transition={{ type: 'spring', duration: 0.5 }}
              />
            )}
            <Monitor className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10 hidden md:inline">Reception Desk</span>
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
                layoutId="activePill"
                className={`absolute inset-0 rounded-full ${isDark ? 'bg-cyan-500/20 border border-cyan-400/30' : 'bg-white shadow-xs border border-slate-200'}`}
                transition={{ type: 'spring', duration: 0.5 }}
              />
            )}
            <Tv className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10 hidden md:inline">Waiting Room TV</span>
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
                layoutId="activePill"
                className={`absolute inset-0 rounded-full ${isDark ? 'bg-cyan-500/20 border border-cyan-400/30' : 'bg-white shadow-xs border border-slate-200'}`}
                transition={{ type: 'spring', duration: 0.5 }}
              />
            )}
            <History className="w-3.5 h-3.5 relative z-10 text-cyan-400" />
            <span className="relative z-10 hidden md:inline">Patient Records</span>
          </button>
        </div>

        {/* User Info / Logout (If logged in as patient) */}
        {patientUser && activeView === 'patient' && (
          <button
            onClick={logoutPatient}
            className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-all shrink-0 ${
              isDark ? 'bg-white/5 hover:bg-white/10 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
            title="Log out patient"
          >
            Exit ({patientUser.name.split(' ')[0]})
          </button>
        )}

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className={`relative p-2 rounded-full transition-all duration-300 shrink-0 ${
            isDark 
              ? 'bg-white/5 hover:bg-white/10 text-amber-300 border border-white/10' 
              : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-xs'
          }`}
        >
          {isDark ? (
            <Sun className="w-4 h-4 transition-transform duration-300 rotate-0 hover:rotate-45" />
          ) : (
            <Moon className="w-4 h-4 transition-transform duration-300 -rotate-12 hover:rotate-0 text-indigo-600" />
          )}
        </button>

      </div>
    </header>
  )
}
