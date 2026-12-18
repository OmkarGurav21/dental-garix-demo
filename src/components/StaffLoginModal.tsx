import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldCheck, Lock, X, ArrowRight, UserCheck, AlertCircle, KeyRound, Sparkles } from 'lucide-react'
import { useQueue } from '../context/QueueContext'

export const StaffLoginModal: React.FC = () => {
  const { 
    showStaffLoginModal, 
    setShowStaffLoginModal, 
    authenticateStaff, 
    targetStaffView, 
    isDark,
    clinic 
  } = useQueue()

  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (showStaffLoginModal) {
      setPin('')
      setError(false)
      setErrorMessage('')
    }
  }, [showStaffLoginModal])

  if (!showStaffLoginModal) return null

  const handleKeypadPress = (digit: string) => {
    setError(false)
    if (pin.length < 4) {
      const nextPin = pin + digit
      setPin(nextPin)
      if (nextPin.length === 4) {
        verifyPin(nextPin)
      }
    }
  }

  const handleBackspace = () => {
    setError(false)
    setPin(prev => prev.slice(0, -1))
  }

  const handleClear = () => {
    setError(false)
    setPin('')
  }

  const verifyPin = (candidatePin: string) => {
    const success = authenticateStaff(candidatePin)
    if (!success) {
      setError(true)
      setErrorMessage('Incorrect PIN. (Default clinic PIN is 2026)')
      setPin('')
    }
  }

  const handleQuickLogin = (rolePin: string) => {
    setPin(rolePin)
    verifyPin(rolePin)
  }

  const getTargetViewLabel = () => {
    if (targetStaffView === 'reception') return 'Reception Desk'
    if (targetStaffView === 'records') return 'Patient Clinical Records'
    if (targetStaffView === 'tv') return 'Waiting Room TV'
    return 'Staff Operations'
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 320 }}
          className={`w-full max-w-sm rounded-[36px] p-6 sm:p-7 relative border shadow-2xl overflow-hidden ${
            isDark 
              ? 'bg-[#0B101B]/95 border-white/10 text-white shadow-[0_25px_70px_rgba(0,0,0,0.8)]' 
              : 'bg-white/95 border-slate-200 text-slate-900 shadow-[0_25px_70px_rgba(15,23,42,0.2)]'
          }`}
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-16 -right-16 w-44 h-44 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={() => setShowStaffLoginModal(false)}
            className="absolute top-5 right-5 p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            title="Cancel"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header Badge */}
          <div className="text-center pt-2">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-400/30 flex items-center justify-center mx-auto mb-3 shadow-[0_0_20px_rgba(6,182,212,0.25)]">
              <Lock className="w-5 h-5 stroke-[2.5]" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-[10px] font-black uppercase tracking-widest border border-cyan-400/20 mb-2">
              <ShieldCheck className="w-3.5 h-3.5" /> Staff Security Gate
            </div>

            <h2 className="text-lg font-black tracking-tight">
              Unlock {getTargetViewLabel()}
            </h2>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              Enter the clinic 4-digit master PIN to access the doctor and receptionist workspace.
            </p>
          </div>

          {/* 4-Digit PIN Dots */}
          <div className="flex items-center justify-center gap-3.5 my-6">
            {[0, 1, 2, 3].map((index) => {
              const isFilled = pin.length > index
              return (
                <motion.div
                  key={index}
                  animate={{
                    scale: isFilled ? [1, 1.25, 1] : 1,
                    borderColor: error 
                      ? '#f43f5e' 
                      : isFilled 
                        ? '#06b6d4' 
                        : isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)',
                    backgroundColor: isFilled 
                      ? '#06b6d4' 
                      : isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'
                  }}
                  transition={{ duration: 0.2 }}
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all shadow-sm ${
                    isFilled ? 'shadow-[0_0_12px_#06b6d4]' : ''
                  }`}
                />
              )
            })}
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center text-xs font-bold text-rose-400 flex items-center justify-center gap-1.5 mb-4"
            >
              <AlertCircle className="w-3.5 h-3.5" /> {errorMessage}
            </motion.div>
          )}

          {/* Numeric Tactile Dialpad */}
          <div className="grid grid-cols-3 gap-2 sm:gap-2.5 max-w-[240px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleKeypadPress(num)}
                className={`h-11 rounded-2xl font-black text-sm transition-all active:scale-95 flex items-center justify-center ${
                  isDark 
                    ? 'bg-white/5 hover:bg-white/10 active:bg-cyan-500/20 text-white border border-white/5' 
                    : 'bg-slate-100 hover:bg-slate-200 active:bg-cyan-100 text-slate-800 border border-slate-200/80 shadow-xs'
                }`}
              >
                {num}
              </button>
            ))}

            <button
              type="button"
              onClick={handleClear}
              className={`h-11 rounded-2xl font-bold text-xs transition-all active:scale-95 flex items-center justify-center text-slate-400 hover:text-rose-400 ${
                isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-100 hover:bg-slate-200'
              }`}
            >
              Clear
            </button>

            <button
              type="button"
              onClick={() => handleKeypadPress('0')}
              className={`h-11 rounded-2xl font-black text-sm transition-all active:scale-95 flex items-center justify-center ${
                isDark 
                  ? 'bg-white/5 hover:bg-white/10 active:bg-cyan-500/20 text-white border border-white/5' 
                  : 'bg-slate-100 hover:bg-slate-200 active:bg-cyan-100 text-slate-800 border border-slate-200/80 shadow-xs'
              }`}
            >
              0
            </button>

            <button
              type="button"
              onClick={handleBackspace}
              className={`h-11 rounded-2xl font-bold text-xs transition-all active:scale-95 flex items-center justify-center text-slate-400 hover:text-white ${
                isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-100 hover:bg-slate-200'
              }`}
            >
              ⌫
            </button>
          </div>

          {/* Quick Demo Staff One-Tap Pills */}
          <div className="mt-6 pt-4 border-t border-white/5 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">
              Quick Staff Access (Demo PIN: 2026)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('2026')}
                className={`p-2 rounded-xl text-[10px] font-bold text-left transition-all border flex items-center gap-1.5 ${
                  isDark 
                    ? 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300' 
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <span>👨‍⚕️</span>
                <span className="truncate">{clinic.leadDoctor.name}</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('2026')}
                className={`p-2 rounded-xl text-[10px] font-bold text-left transition-all border flex items-center gap-1.5 ${
                  isDark 
                    ? 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300' 
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <span>👩‍💼</span>
                <span className="truncate">Reception</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
