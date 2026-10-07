import React, { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, Sparkles, MapPin, CheckCircle, Clock } from 'lucide-react'
import { useQueue } from '../../context/QueueContext'
import { sound } from '../../utils/soundEngine'

const ToothIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M 8 3 C 5.5 3 3.5 5 3.5 7.5 C 3.5 9 4.3 10.3 5.5 11 V 18 C 5.5 19.7 6.8 21 8.5 21 C 10 21 11 20 11 18.5 V 15 H 13 V 18.5 C 13 20 14 21 15.5 21 C 17.2 21 18.5 19.7 18.5 18 V 11 C 19.7 10.3 20.5 9 20.5 7.5 C 20.5 5 18.5 3 16 3 C 14.5 3 13 4 12 5 C 11 4 9.5 3 8 3 Z" />
  </svg>
)
export const WaitingRoomTvView: React.FC = () => {
  const { clinic, isDark, appointments, currentToken, activeAppointment, chairs } = useQueue()
  const [time, setTime] = useState<string>('')

  useEffect(() => {
    const update = () => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    }
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [])

  const prevTokenRef = useRef<number>(currentToken)
  useEffect(() => {
    if (prevTokenRef.current !== currentToken) {
      sound.playCalledInChair()
      prevTokenRef.current = currentToken
    }
  }, [currentToken])

  const nextWaiting = appointments
    .filter(a => a.status === 'waiting' || a.status === 'confirmed')
    .slice(0, 4)

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 sm:px-12 flex flex-col justify-between max-w-[1400px] mx-auto relative overflow-hidden">
      
      {/* Ambient Spatial Lighting */}
      <div className="fixed top-1/3 left-1/4 w-[600px] h-[600px] rounded-full glow-cyan opacity-25 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-10 right-1/4 w-[500px] h-[500px] rounded-full glow-magenta opacity-20 blur-[120px] pointer-events-none" />

      {/* Top Banner (TV Header) */}
      <div className={`p-6 rounded-[36px] flex items-center justify-between transition-all ${
        isDark ? 'glass-panel-dark' : 'glass-panel-light'
      }`}>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-extrabold text-xl shadow-md border border-cyan-400/30">
            <ToothIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">{clinic.name}</h1>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              Live Operatory Display • Please watch your token
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden sm:block text-right">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Current Time</div>
            <div className="font-mono-num text-xl font-extrabold tracking-tight text-cyan-400">
              {time || '10:45:00 AM'}
            </div>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Live Queue Online
          </div>
        </div>
      </div>

      {/* Main Center Stage: NOW SERVING Spatial Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 my-8 items-center flex-1">
        
        {/* Left 7 Cols: Massive Hero Token Squircle */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className={`relative p-8 sm:p-12 rounded-[52px] overflow-hidden text-center transition-all ${
            isDark 
              ? 'bg-gradient-to-b from-[#182337]/90 to-[#0F1726]/90 border border-cyan-400/40 shadow-[0_30px_100px_rgba(6,182,212,0.25),inset_0_1px_2px_rgba(255,255,255,0.3)]' 
              : 'bg-gradient-to-b from-white to-[#F0F6FF] border border-cyan-300 shadow-[0_30px_90px_rgba(6,182,212,0.18),inset_0_1px_2px_#ffffff]'
          }`}>
            
            {/* Top Luminous Badge */}
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-400 text-xs font-extrabold tracking-widest uppercase mb-4 shadow-sm">
              <Volume2 className="w-4 h-4 animate-bounce" />
              Now Serving in Operatory
            </div>

            <div className="text-sm uppercase tracking-widest text-slate-400 font-semibold">Active Patient Token</div>
            
            {/* Huge Neo-Tactile Dotted LED Number */}
            <motion.div 
              key={currentToken}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="font-mono-num text-7xl sm:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400 tracking-tighter my-4 py-2"
            >
              #{currentToken}
            </motion.div>

            {/* 3 Operatory Live Concurrent Display */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
              {chairs.map(ch => {
                const chairInChair = appointments.find(a => a.chair === ch && a.status === 'in_chair')
                return (
                  <div 
                    key={ch}
                    className={`p-3.5 rounded-2xl border transition-all text-left ${
                      chairInChair 
                        ? isDark
                          ? 'bg-cyan-500/15 border-cyan-400/40 shadow-xs' 
                          : 'bg-cyan-50 border-cyan-300 shadow-xs'
                        : isDark ? 'bg-white/[0.02] border-white/5 opacity-70' : 'bg-slate-50 border-slate-200 opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                        {ch.split(' ')[0]} {ch.includes('2') ? '(Aesthetic)' : ch.includes('3') ? '(Surgical)' : '(General)'}
                      </span>
                      <span className={`w-2 h-2 rounded-full ${chairInChair ? 'bg-cyan-400 animate-pulse' : 'bg-slate-500'}`} />
                    </div>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className={`font-mono-num text-lg font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {chairInChair ? `#${chairInChair.tokenNumber}` : 'Ready'}
                      </span>
                      <span className="text-[11px] font-semibold text-cyan-400 truncate max-w-[100px]">
                        {chairInChair ? chairInChair.patientName.split(' ')[0] : 'Open'}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

          </div>
        </div>

        {/* Right 5 Cols: Up Next Glass Queue Cards */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Upcoming Patients in Queue
            </span>
            <span className="text-xs text-cyan-400 font-medium">Please be ready</span>
          </div>

          <div className="space-y-3">
            {nextWaiting.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`p-4 rounded-[28px] transition-all flex items-center justify-between ${
                  isDark ? 'pebble-card-dark' : 'pebble-card-light'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-mono-num text-lg font-black ${
                    idx === 0 
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-400/30' 
                      : isDark ? 'bg-white/5 text-slate-300' : 'bg-slate-100 text-slate-700'
                  }`}>
                    #{item.tokenNumber}
                  </div>
                  <div>
                    <div className="font-bold text-sm">{item.patientName}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{item.concernTitle}</div>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    idx === 0
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-400/30'
                      : 'bg-white/5 text-slate-400'
                  }`}>
                    {idx === 0 ? 'Next Up' : `~${idx * 15 + 10}m`}
                  </span>
                  <div className="text-[10px] text-slate-400 mt-1">{item.chair.split(' ')[0]}</div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Quick Notice Card */}
          <div className={`p-4 rounded-3xl ${isDark ? 'bg-white/[0.03] border border-white/5' : 'bg-slate-100/70'} text-xs text-slate-400 flex items-center gap-3`}>
            <Clock className="w-5 h-5 text-cyan-400 shrink-0" />
            <span>Patients who booked via WhatsApp receive automatic buzzer notifications when 1 patient remains ahead.</span>
          </div>
        </div>

      </div>

      {/* Bottom Footer Info */}
      <div className="text-center text-xs text-slate-500 font-medium">
        Real-time Waiting Room Display Mode • Live Patient Queue
      </div>

    </div>
  )
}
