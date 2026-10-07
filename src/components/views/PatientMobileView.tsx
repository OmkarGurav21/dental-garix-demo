import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sparkles, Clock, MapPin, ChevronRight, 
  User, Phone, Check, RefreshCw, Calendar, 
  Activity, ArrowRight, LogOut, CheckCircle2,
  AlertCircle, ShieldCheck, HeartPulse, BellRing
} from 'lucide-react'
import { useQueue, PatientAppointment, getFormattedDate, getAvailableTimeSlots } from '../../context/QueueContext'
import { sound } from '../../utils/soundEngine'
import { ThemedDatePicker } from '../common/ThemedDatePicker'
import { 
  getPatientSelfBookingWhatsAppLink, 
  getShareTokenWhatsAppLink, 
  WhatsAppIcon,
  CLINIC_WHATSAPP_NUMBER 
} from '../../utils/whatsapp'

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


export const PatientMobileView: React.FC = () => {
  const { 
    clinic, isDark, patientUser, loginPatient, logoutPatient,
    bookAppointment, appointments, currentToken, myCurrentAppointment, 
    setActiveView, getQueueAheadForAppointment, updateStatus
  } = useQueue()

  const TODAY = getFormattedDate(0)
  const TOMORROW = getFormattedDate(1)

  // Login form state
  const [loginName, setLoginName] = useState('')
  const [loginPhone, setLoginPhone] = useState('')

  // Booking Flow State
  const [isBooking, setIsBooking] = useState(false)
  const [bookingStep, setBookingStep] = useState<'concern' | 'slot' | 'confirmed'>('concern')
  const [selectedConcernId, setSelectedConcernId] = useState<string>(clinic.concerns[0].id)
  const [bookingDate, setBookingDate] = useState<string>(TODAY)
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false)
  const [selectedSlot, setSelectedSlot] = useState<string>('11:00 AM')
  const [lastBookedAptId, setLastBookedAptId] = useState<string | null>(null)

  const slots = getAvailableTimeSlots(bookingDate, getFormattedDate(0))
  const selectedConcern = clinic.concerns.find(c => c.id === selectedConcernId) || clinic.concerns[0]

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return ''
    const parts = dateStr.split('-').map(Number)
    if (parts.length !== 3) return dateStr
    const d = new Date(parts[0], parts[1] - 1, parts[2])
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' })
  }

  const formatFullDate = (dateStr: string) => {
    if (!dateStr) return ''
    const parts = dateStr.split('-').map(Number)
    if (parts.length !== 3) return dateStr
    const d = new Date(parts[0], parts[1] - 1, parts[2])
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
  }

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedName = loginName.trim()
    if (trimmedName.length < 3) {
      alert("Please enter your full name (minimum 3 characters).")
      return
    }

    const phoneClean = loginPhone.replace(/\D/g, '')
    if (phoneClean.length < 10) {
      alert("Please enter a valid WhatsApp number with at least 10 digits.")
      return
    }

    loginPatient(trimmedName, loginPhone.trim())
  }

  const handleConfirmBooking = () => {
    if (!patientUser) return
    const apt = bookAppointment({
      patientName: patientUser.name,
      phone: patientUser.phone,
      concernId: selectedConcern.id,
      timeSlot: selectedSlot,
      date: bookingDate,
    })
    setLastBookedAptId(apt.id)
    setBookingStep('confirmed')

    // Automatically trigger WhatsApp confirmation link
    const waLink = getPatientSelfBookingWhatsAppLink(apt)
    try {
      window.open(waLink, '_blank')
    } catch {
      // Browser popup blocker fallback
    }
  }

  // Active appointment: look up live reactive object from appointments so status updates in real-time!
  const liveLastBooked = lastBookedAptId ? appointments.find(a => a.id === lastBookedAptId) || null : null
  const activeApt = liveLastBooked || myCurrentAppointment
  const isAptCompleted = activeApt?.status === 'completed'
  const isAptCancelled = activeApt?.status === 'cancelled'

  // Multi-chair queue ahead calculation
  const queueInfo = activeApt ? getQueueAheadForAppointment(activeApt) : {
    patientsAhead: 0,
    inChairPatient: null,
    isNextUp: false,
    isCurrentTurn: false,
    isChairReady: false,
  }

  const patientsAhead = queueInfo.patientsAhead
  const isMyTurnNow = activeApt?.status === 'in_chair'
  const isNextUp = queueInfo.isNextUp && !isAptCompleted && !isAptCancelled && activeApt?.date === TODAY
  const isChairReadyForMe = queueInfo.isChairReady && (activeApt?.status === 'waiting' || activeApt?.status === 'confirmed') && activeApt?.date === TODAY

  // Track sound alert to prevent re-triggering repeatedly
  const alertedAheadRef = useRef<boolean>(false)
  const alertedTurnRef = useRef<boolean>(false)

  useEffect(() => {
    if (isNextUp && !alertedAheadRef.current) {
      sound.playOnePatientAhead()
      alertedAheadRef.current = true
    } else if (!isNextUp) {
      alertedAheadRef.current = false
    }

    if (isMyTurnNow && !alertedTurnRef.current) {
      sound.playCalledInChair()
      alertedTurnRef.current = true
    } else if (!isMyTurnNow) {
      alertedTurnRef.current = false
    }
  }, [isNextUp, isMyTurnNow])

  const innerAppContent = (
    <div className={`w-full h-full flex flex-col transition-colors duration-300 ${
      isDark ? 'bg-[#080B11] text-white' : 'bg-[#FAFCFF] text-slate-800'
    }`}>
      
      {/* Top Status Bar Spacer (Desktop mockup only) */}
      <div className="hidden sm:flex h-11 shrink-0 items-end justify-between px-7 pb-1 text-[11px] font-bold text-slate-400">
        <span>9:41</span>
        <span className="flex items-center gap-1.5">
          <span>5G</span>
          <div className="w-4 h-2.5 border border-current rounded-sm flex p-0.5">
            <div className="w-full h-full bg-current rounded-2xs" />
          </div>
        </span>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          STATE 1: NOT LOGGED IN -> STEP 1 LOGIN GATEWAY
      ────────────────────────────────────────────────────────────── */}
      {!patientUser ? (
        <div className="px-6 py-6 flex-1 flex flex-col justify-between">
          <div>
            {/* Header / Brand */}
            <div className="flex items-center justify-between pt-2 mb-6">
              <div>
                <span className="text-[11px] font-bold tracking-widest text-cyan-400 uppercase">
                  Patient Portal
                </span>
                <h1 className="text-xl font-black tracking-tight mt-0.5">
                  {clinic.name}
                </h1>
                <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-cyan-400" />
                  {clinic.location}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-400/30 flex items-center justify-center font-black text-lg">
                <ToothIcon className="w-5 h-5" />
              </div>
            </div>

            {/* Welcome banner */}
            <div className={`p-4 rounded-3xl mb-6 relative overflow-hidden backdrop-blur-xl border transition-all ${
              isDark 
                ? 'bg-gradient-to-br from-cyan-500/10 via-transparent to-purple-500/5 border-cyan-500/20' 
                : 'bg-cyan-50/80 border-cyan-200'
            }`}>
              <div className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Instant Zero-Wait Access
              </div>
              <div className="text-sm font-extrabold mt-1">Sign in with Name & WhatsApp</div>
              <div className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                No password required. Your live token and appointment alerts are pinged directly to your WhatsApp.
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 pl-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-2xl text-xs font-medium outline-none transition-all ${
                      isDark 
                        ? 'bg-black/30 border border-white/10 text-white focus:border-cyan-400' 
                        : 'bg-white border border-slate-200 text-slate-900 focus:border-cyan-400 shadow-xs'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 pl-1">
                  WhatsApp Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="tel"
                    required
                    pattern="[\+0-9\s\-]+"
                    placeholder="+91 98220 12345"
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-2xl text-xs font-medium outline-none transition-all ${
                      isDark 
                        ? 'bg-black/30 border border-white/10 text-white focus:border-cyan-400' 
                        : 'bg-white border border-slate-200 text-slate-900 focus:border-cyan-400 shadow-xs'
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-[0_10px_25px_rgba(6,182,212,0.35)] transition-all flex items-center justify-center gap-2 mt-2"
              >
                Continue to Portal <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Quick Doctor / Staff Shortcut */}
          <div className="pt-6 border-t border-white/5 text-center">
            <button
              onClick={() => setActiveView('reception')}
              className="text-[11px] text-slate-400 hover:text-cyan-400 font-medium transition-colors"
            >
              Are you clinic staff? <span className="font-bold underline">Open Reception Desk →</span>
            </button>
          </div>
        </div>
      ) : (

      /* ─────────────────────────────────────────────────────────────
          STATE 2: LOGGED IN PATIENT HUB & BOOKING
      ────────────────────────────────────────────────────────────── */
        <div className="px-5 pt-3 pb-8 flex-1 flex flex-col overflow-y-auto">
          
          {/* Main Patient Header */}
          <div className="flex items-center justify-between pb-3">
            <div>
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
                Logged in as Patient
              </span>
              <h2 className="text-base font-extrabold tracking-tight mt-0.5">
                Hello, {patientUser.name.split(' ')[0]} 👋
              </h2>
            </div>
            <button
              onClick={logoutPatient}
              className="text-[10px] font-bold px-2.5 py-1 rounded-full text-slate-400 hover:text-rose-400 transition-colors"
              title="Sign out"
            >
              Sign out
            </button>
          </div>

          {/* ── Sub-view A: Booking Flow in Progress ── */}
          {isBooking ? (
            <div className="space-y-4 pt-1">
              
              {/* Back to Home CTA */}
              <button
                onClick={() => {
                  setIsBooking(false)
                  setBookingStep('concern')
                }}
                className="text-[11px] text-cyan-400 font-bold flex items-center gap-1"
              >
                ← Back to Home Hub
              </button>

              <AnimatePresence mode="wait">
                
                {/* STEP 1 OF BOOKING: CHOOSE CONCERN / SYMPTOM (NO PRICING) */}
                {bookingStep === 'concern' && (
                  <motion.div
                    key="step-concern"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="space-y-3"
                  >
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        What brings you in today?
                      </span>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Select your concern. Doctor will examine and guide the exact treatment.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      {clinic.concerns.map((item) => {
                        const isSelected = selectedConcernId === item.id
                        return (
                          <div
                            key={item.id}
                            onClick={() => setSelectedConcernId(item.id)}
                            className={`p-3.5 rounded-3xl cursor-pointer transition-all relative ${
                              isDark ? 'pebble-card-dark' : 'pebble-card-light'
                            } ${
                              isSelected 
                                ? 'border-cyan-400 ring-2 ring-cyan-400/20 shadow-[0_0_20px_rgba(6,182,212,0.18)]' 
                                : ''
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="text-xs font-bold leading-tight">{item.title}</h3>
                                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{item.subtitle}</p>
                                <span className="text-[10px] font-medium text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded-full inline-flex items-center gap-1 mt-2">
                                  <Clock className="w-2.5 h-2.5" /> Est. {item.duration}
                                </span>
                              </div>
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                isSelected ? 'bg-cyan-500 text-black' : 'border border-slate-600'
                              }`}>
                                {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    <button
                      onClick={() => setBookingStep('slot')}
                      className="w-full py-3.5 px-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-[0_10px_25px_rgba(6,182,212,0.35)] transition-all flex items-center justify-center gap-1.5 mt-2"
                    >
                      Pick Time Slot <ChevronRight className="w-4 h-4" />
                    </button>
                  </motion.div>
                )}

                {/* STEP 2 OF BOOKING: SELECT DATE & TIME SLOT */}
                {bookingStep === 'slot' && (
                  <motion.div
                    key="step-slot"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    {/* Selected Concern Summary */}
                    <div className={`p-4 rounded-3xl ${isDark ? 'pebble-card-dark' : 'pebble-card-light'}`}>
                      <div className="text-[10px] font-bold text-cyan-400 uppercase">Selected Concern</div>
                      <div className="text-xs font-bold mt-0.5">{selectedConcern.title}</div>
                      <div className="text-[11px] text-slate-400">{clinic.leadDoctor.name} • {selectedConcern.chair}</div>
                    </div>

                    {/* SECTION 1: APPOINTMENT DATE SELECTION */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          1. Select Date
                        </span>
                        <span className="text-[11px] font-bold text-cyan-400">
                          {bookingDate === TODAY ? 'Today' : bookingDate === TOMORROW ? 'Tomorrow' : formatDisplayDate(bookingDate)}
                        </span>
                      </div>

                      {/* Fluid Motion Date Pill Bar (Exact Header Style) */}
                      <div className={`flex items-center gap-1 p-1 rounded-full backdrop-blur-2xl transition-all duration-300 ${
                        isDark 
                          ? 'bg-[#0E1524]/85 border border-white/10 shadow-[0_12px_30px_rgba(0,0,0,0.4)]' 
                          : 'bg-white/85 border border-slate-200/80 shadow-[0_12px_30px_rgba(15,23,42,0.08)]'
                      }`}>
                        {/* Today Pill */}
                        <button
                          type="button"
                          onClick={() => setBookingDate(TODAY)}
                          className={`relative flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                            bookingDate === TODAY
                              ? isDark ? 'text-white' : 'text-slate-900'
                              : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {bookingDate === TODAY && (
                            <motion.div
                              layoutId="patientBookingDatePill"
                              className={`absolute inset-0 rounded-full ${
                                isDark 
                                  ? 'bg-cyan-500/20 border border-cyan-400/30' 
                                  : 'bg-white shadow-xs border border-slate-200'
                              }`}
                              transition={{ type: 'spring', duration: 0.5 }}
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Today
                          </span>
                        </button>

                        {/* Tomorrow Pill */}
                        <button
                          type="button"
                          onClick={() => setBookingDate(TOMORROW)}
                          className={`relative flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                            bookingDate === TOMORROW
                              ? isDark ? 'text-white' : 'text-slate-900'
                              : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {bookingDate === TOMORROW && (
                            <motion.div
                              layoutId="patientBookingDatePill"
                              className={`absolute inset-0 rounded-full ${
                                isDark 
                                  ? 'bg-cyan-500/20 border border-cyan-400/30' 
                                  : 'bg-white shadow-xs border border-slate-200'
                              }`}
                              transition={{ type: 'spring', duration: 0.5 }}
                            />
                          )}
                          <span className="relative z-10">Tomorrow</span>
                        </button>

                        {/* Pick Date / Custom Date Pill */}
                        <button
                          type="button"
                          onClick={() => setShowDatePicker(true)}
                          className={`relative flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                            bookingDate !== TODAY && bookingDate !== TOMORROW
                              ? isDark ? 'text-white' : 'text-slate-900'
                              : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {bookingDate !== TODAY && bookingDate !== TOMORROW && (
                            <motion.div
                              layoutId="patientBookingDatePill"
                              className={`absolute inset-0 rounded-full ${
                                isDark 
                                  ? 'bg-cyan-500/20 border border-cyan-400/30' 
                                  : 'bg-white shadow-xs border border-slate-200'
                              }`}
                              transition={{ type: 'spring', duration: 0.5 }}
                            />
                          )}
                          <Calendar className="w-3.5 h-3.5 relative z-10 text-cyan-400 shrink-0" />
                          <span className="relative z-10 truncate text-[11px] font-mono-num">
                            {bookingDate !== TODAY && bookingDate !== TOMORROW 
                              ? formatDisplayDate(bookingDate)
                              : 'Pick Date'}
                          </span>
                        </button>
                      </div>

                      {/* Tactile Interactive Date Indicator Card */}
                      <div 
                        onClick={() => setShowDatePicker(true)}
                        className={`mt-2.5 p-3.5 rounded-3xl cursor-pointer border flex items-center justify-between gap-3 transition-all group ${
                          isDark 
                            ? 'bg-white/5 hover:bg-white/10 border-white/10' 
                            : 'bg-white hover:bg-slate-50 border-slate-200 shadow-xs'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-2xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                            <Calendar className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold flex items-center gap-1.5 truncate">
                              <span className="truncate">{formatFullDate(bookingDate)}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">Tap to browse calendar & future dates</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {bookingDate === TODAY && (
                            <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                              Today
                            </span>
                          )}
                          <span className="text-[11px] font-bold text-cyan-400 flex items-center gap-0.5 whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
                            Change →
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 2: GUARANTEED TIME SLOTS (Up to 3 Chairs Concurrently) */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          2. {bookingDate === TODAY ? "Today's Guaranteed Slots" : bookingDate === TOMORROW ? "Tomorrow's Guaranteed Slots" : `Slots for ${formatDisplayDate(bookingDate)}`}
                        </span>
                        <span className="text-[10px] text-cyan-400 font-semibold">
                          3 Operatories Running
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {slots.map((slot) => {
                          const isSelected = selectedSlot === slot
                          // Check if user's assigned chair is taken for this slot
                          const isThisChairTaken = appointments.some(
                            a => a.date === bookingDate && 
                                 a.timeSlot === slot && 
                                 a.chair === selectedConcern.chair && 
                                 a.status !== 'cancelled'
                          )
                          // Count how many of the 3 chairs are booked for this slot
                          const chairsBooked = appointments.filter(
                            a => a.date === bookingDate && 
                                 a.timeSlot === slot && 
                                 a.status !== 'cancelled'
                          ).length
                          const chairsFree = Math.max(0, 3 - chairsBooked)

                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isThisChairTaken}
                              onClick={() => !isThisChairTaken && setSelectedSlot(slot)}
                              className={`relative p-3 rounded-2xl text-xs font-semibold text-center transition-all duration-200 overflow-hidden ${
                                isThisChairTaken
                                  ? 'opacity-40 cursor-not-allowed bg-white/5 border border-white/5 text-slate-500'
                                  : isDark ? 'pebble-card-dark' : 'pebble-card-light'
                              } ${
                                isSelected 
                                  ? isDark ? 'text-white' : 'text-slate-900' 
                                  : isDark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {isSelected && !isThisChairTaken && (
                                <motion.div
                                  layoutId="activePatientSlotPill"
                                  className={`absolute inset-0 rounded-2xl ${
                                    isDark 
                                      ? 'bg-cyan-500/20 border border-cyan-400/40 shadow-[0_0_20px_rgba(6,182,212,0.18)]' 
                                      : 'bg-white shadow-xs border border-cyan-400/60'
                                  }`}
                                  transition={{ type: 'spring', duration: 0.45 }}
                                />
                              )}
                              <div className="relative z-10 flex flex-col items-center justify-center gap-0.5 font-bold">
                                <span className="flex items-center gap-1.5">
                                  {slot}
                                  {isSelected && !isThisChairTaken && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                                  )}
                                </span>
                                <span className={`text-[9px] font-medium ${isThisChairTaken ? 'text-rose-400' : 'text-slate-400'}`}>
                                  {isThisChairTaken ? 'Room Full' : `${chairsFree}/3 Rooms Open`}
                                </span>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className={`p-3 rounded-2xl ${isDark ? 'bg-cyan-500/10 border border-cyan-500/20' : 'bg-cyan-50 border border-cyan-200'} text-[11px] text-cyan-400 flex items-start gap-2`}>
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>Instant token confirmed on WhatsApp ({patientUser.phone}). Zero waiting anxiety.</span>
                    </div>

                    <button
                      onClick={handleConfirmBooking}
                      className="w-full py-3.5 px-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-[0_10px_25px_rgba(6,182,212,0.35)] transition-all flex items-center justify-center gap-1.5 mt-2"
                    >
                      Confirm Appointment & Token <Sparkles className="w-4 h-4" />
                    </button>
                  </motion.div>
                )}

                {/* STEP 3 OF BOOKING: CONFIRMED LIVE PEBBLE TOKEN */}
                {bookingStep === 'confirmed' && (
                  <motion.div
                    key="step-confirmed"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-4 pt-1"
                  >
                    {(() => {
                      const displayApt = liveLastBooked || activeApt
                      return (
                        <>
                          <div className={`relative p-5 rounded-[36px] overflow-hidden text-center transition-all ${
                            isDark 
                              ? 'bg-gradient-to-b from-[#162235]/90 to-[#0F1624]/90 border border-cyan-400/40 shadow-[0_20px_60px_rgba(6,182,212,0.22),inset_0_1px_1px_rgba(255,255,255,0.3)]' 
                              : 'bg-gradient-to-b from-white to-[#F0F7FF] border border-cyan-300 shadow-[0_20px_50px_rgba(6,182,212,0.18),inset_0_1px_2px_#ffffff]'
                          }`}>
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold tracking-wide uppercase mb-3">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                              Token Confirmed Active
                            </div>

                            <div className="text-[11px] text-slate-400 uppercase tracking-widest font-semibold">Your Live Token</div>
                            <div className="font-mono-num text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400 tracking-tighter my-2">
                              #{displayApt?.tokenNumber}
                            </div>

                            <div className="text-xs font-bold">{displayApt?.patientName}</div>
                            <div className="text-[11px] text-cyan-400 font-medium">{displayApt?.concernTitle}</div>

                            <div className="mt-4 pt-4 border-t border-white/10">
                              <div className="grid grid-cols-2 gap-2 text-left">
                                <div className={`p-2.5 rounded-2xl ${isDark ? 'bg-black/30' : 'bg-white shadow-xs'}`}>
                                  <div className="text-[9px] uppercase font-bold text-slate-400">Appointment Date</div>
                                  <div className="font-mono-num text-xs font-bold text-cyan-400">
                                    {displayApt?.date === TODAY 
                                      ? 'Today' 
                                      : displayApt?.date === TOMORROW 
                                        ? 'Tomorrow' 
                                        : formatDisplayDate(displayApt?.date || '')}
                                  </div>
                                </div>
                                <div className={`p-2.5 rounded-2xl ${isDark ? 'bg-black/30' : 'bg-white shadow-xs'}`}>
                                  <div className="text-[9px] uppercase font-bold text-slate-400">Guaranteed Slot</div>
                                  <div className="font-mono-num text-xs font-bold text-emerald-400">
                                    {displayApt?.timeSlot}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Operatory Assigned */}
                            <div className="mt-3 text-[10px] text-slate-400">
                              Assigned: <span className="font-bold text-cyan-400">{displayApt?.chair}</span>
                            </div>
                          </div>

                          {/* Actions: Self Check-in */}
                          {displayApt?.status === 'confirmed' && (
                            <div className="mb-4">
                              <button
                                onClick={() => updateStatus(displayApt.id, 'waiting')}
                                className={`w-full py-3.5 rounded-2xl font-black text-sm uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all ${
                                  isDark 
                                    ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.3)]' 
                                    : 'bg-cyan-500 hover:bg-cyan-600 text-white shadow-cyan-500/30'
                                }`}
                              >
                                <MapPin className="w-4 h-4" /> I'm in the Lobby
                              </button>
                              <p className="text-center text-[9.5px] text-slate-400 mt-2 px-2 font-medium">
                                Tap this button once you arrive at the clinic so the receptionist knows you are here.
                              </p>
                            </div>
                          )}

                          {/* Instant WhatsApp Confirmation Card */}
                          <div className={`p-4 rounded-3xl border transition-all ${
                            isDark 
                              ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300' 
                              : 'bg-emerald-50 border-emerald-300 text-emerald-950'
                          }`}>
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-7 h-7 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                                <WhatsAppIcon className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="text-xs font-black">WhatsApp Token Confirmation</div>
                                <div className="text-[10px] opacity-80">Track live queue anytime directly from WhatsApp</div>
                              </div>
                            </div>

                            <div className="flex gap-2 mt-3">
                              <a
                                href={displayApt ? getPatientSelfBookingWhatsAppLink(displayApt) : '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[11px] shadow-sm transition-all flex items-center justify-center gap-1.5"
                              >
                                <WhatsAppIcon className="w-3.5 h-3.5" /> Open WhatsApp Chat
                              </a>
                              {displayApt && (
                                <a
                                  href={getShareTokenWhatsAppLink(displayApt)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`py-2.5 px-3 rounded-xl font-bold text-[11px] transition-all flex items-center justify-center gap-1.5 border ${
                                    isDark 
                                      ? 'bg-white/5 hover:bg-white/10 text-white border-white/10' 
                                      : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200 shadow-xs'
                                  }`}
                                >
                                  Share Token
                                </a>
                              )}
                            </div>
                          </div>
                        </>
                      )
                    })()}

                    <button
                      onClick={() => {
                        setIsBooking(false)
                        setBookingStep('concern')
                      }}
                      className="w-full py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all"
                    >
                      Return to Welcome Hub
                    </button>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          ) : (

          /* ── Sub-view B: Patient Welcome Landing Page ── */
            <div className="space-y-4 pt-2">
              
              {/* Heads-up Alert Banner (When only 1 patient ahead in THIS operatory) */}
              {isNextUp && activeApt && (
                <div className={`p-3.5 rounded-3xl animate-bounce border flex items-center gap-3 ${
                  isDark 
                    ? 'bg-amber-500/20 border-amber-400/40 text-amber-300' 
                    : 'bg-amber-50 border-amber-300 text-amber-900 shadow-md'
                }`}>
                  <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                    <BellRing className="w-4 h-4 animate-pulse" />
                  </div>
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider">
                      Heads-up! You are Next Up
                    </div>
                    <div className="text-[11px] opacity-90 mt-0.5">
                      Only 1 patient ahead in <span className="font-bold underline">{activeApt.chair}</span>. Please proceed to the clinic lobby.
                    </div>
                  </div>
                </div>
              )}

              {/* Called in Chair Banner */}
              {isMyTurnNow && activeApt && !isAptCompleted && (
                <div className={`p-4 rounded-3xl animate-pulse border flex items-center gap-3 ${
                  isDark 
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.3)]' 
                    : 'bg-emerald-100 border-emerald-400 text-emerald-950 shadow-lg'
                }`}>
                  <div className="w-9 h-9 rounded-2xl bg-emerald-400 text-slate-950 flex items-center justify-center shrink-0 font-black">
                    ✓
                  </div>
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider">Your Turn! Please Enter Chair</div>
                    <div className="text-[11px] opacity-90 mt-0.5">
                      Doctor is ready in <span className="font-extrabold underline">{activeApt.chair}</span>. Proceed inside!
                    </div>
                  </div>
                </div>
              )}

              {/* Chair Ready Banner (0 ahead and chair is open) */}
              {isChairReadyForMe && activeApt && (
                <div className={`p-3.5 rounded-3xl border flex items-center gap-3 ${
                  isDark 
                    ? 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300' 
                    : 'bg-cyan-50 border-cyan-300 text-cyan-950 shadow-xs'
                }`}>
                  <div className="w-8 h-8 rounded-xl bg-cyan-400 text-slate-950 flex items-center justify-center shrink-0 font-bold">
                    ✦
                  </div>
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider">
                      {activeApt.chair} is Ready
                    </div>
                    <div className="text-[11px] opacity-90 mt-0.5">
                      Zero patients ahead of you in this room. Reception will call your token shortly.
                    </div>
                  </div>
                </div>
              )}

              {/* Active Token Card OR Completed Consultation Card */}
              {activeApt && isAptCompleted ? (
                /* ── COMPLETED VISIT CARD ── */
                <div className={`p-5 rounded-3xl relative overflow-hidden border transition-all ${
                  isDark 
                    ? 'bg-gradient-to-br from-emerald-950/40 via-slate-900 to-black border-emerald-500/30 shadow-md' 
                    : 'bg-gradient-to-br from-emerald-50 via-white to-slate-50 border-emerald-200 shadow-sm'
                }`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 uppercase tracking-wider">
                        <CheckCircle2 className="w-3 h-3" /> Consultation Done
                      </span>
                      <div className="font-mono-num text-3xl font-black text-white mt-2">
                        Token #{activeApt.tokenNumber}
                      </div>
                      <div className="text-xs font-extrabold text-slate-200 mt-0.5">{activeApt.concernTitle}</div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        Completed in <span className="text-cyan-400 font-bold">{activeApt.chair}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-400 block">{formatDisplayDate(activeApt.date)}</span>
                      <span className="text-[10px] text-emerald-400 font-medium block mt-0.5">{activeApt.timeSlot}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Need post-care help or prescriptions?</span>
                    <a
                      href={`https://wa.me/${CLINIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi Apex Dental, I just completed my visit for Token #${activeApt.tokenNumber} (${activeApt.concernTitle}). I have a follow-up question.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] transition-colors"
                    >
                      <WhatsAppIcon className="w-3 h-3" /> Chat with Clinic
                    </a>
                  </div>
                </div>
              ) : activeApt ? (
                /* ── ACTIVE VISIT IN PROGRESS / CONFIRMED ── */
                <div className={`p-4 rounded-3xl relative overflow-hidden border transition-all ${
                  isDark 
                    ? 'bg-gradient-to-br from-[#162235] to-[#0F1624] border-cyan-400/40 shadow-md' 
                    : 'bg-cyan-50 border-cyan-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> 
                        {activeApt.date === TODAY ? 'Active Visit Today' : activeApt.date === TOMORROW ? 'Advance Visit • Tomorrow' : `Advance Visit • ${formatDisplayDate(activeApt.date)}`}
                      </span>
                      <div className="font-mono-num text-3xl font-black text-cyan-400 mt-1">
                        Token #{activeApt.tokenNumber}
                      </div>
                      <div className="text-xs font-semibold mt-0.5">{activeApt.concernTitle}</div>
                      <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-cyan-400" />
                        <span>{formatDisplayDate(activeApt.date)}</span> • <span className="text-cyan-400 font-bold">{activeApt.timeSlot}</span>
                      </div>
                      <div className="text-[10px] font-bold text-cyan-500 mt-1">
                        Assigned: {activeApt.chair}
                      </div>
                    </div>
                    <div className="text-right">
                      {activeApt.date === TODAY ? (
                        <>
                          <div className="text-[9px] text-slate-400 font-bold uppercase">Now in {activeApt.chair.split(' ')[0]}</div>
                          <div className="font-mono-num text-lg font-bold text-amber-400">
                            {queueInfo.inChairPatient ? `#${queueInfo.inChairPatient.tokenNumber}` : 'Chair Open'}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1">
                            {isMyTurnNow ? (
                              <span className="text-emerald-400 font-bold">Your Turn!</span>
                            ) : queueInfo.isChairReady ? (
                              <span className="text-cyan-400 font-bold">You are Next!</span>
                            ) : (
                              `${patientsAhead} ahead in room`
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-end">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-400/30">
                            Slot Confirmed
                          </span>
                          <span className="text-[10px] text-slate-400 mt-1">{activeApt.chair}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions: Cancel & Track */}
                  <div className="mt-3 pt-3 border-t border-white/10 flex flex-col gap-2">
                    {activeApt.status === 'confirmed' && (
                      <div className="mb-2">
                        <button
                          onClick={() => updateStatus(activeApt.id, 'waiting')}
                          className={`w-full py-3.5 rounded-2xl font-black text-sm uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all ${
                            isDark 
                              ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.3)]' 
                              : 'bg-cyan-500 hover:bg-cyan-600 text-white shadow-cyan-500/30'
                          }`}
                        >
                          <MapPin className="w-4 h-4" /> I'm in the Lobby
                        </button>
                        <p className="text-center text-[9.5px] text-slate-400 mt-2 px-2 font-medium">
                          Tap this button once you arrive at the clinic so the receptionist knows you are here.
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">Save token & track via WhatsApp:</span>
                      <a
                        href={getShareTokenWhatsAppLink(activeApt)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 hover:underline"
                      >
                        <WhatsAppIcon className="w-3 h-3" /> Save to WhatsApp
                      </a>
                    </div>
                    {activeApt.status !== 'in_chair' && (
                      <div className="flex items-center justify-between mt-1 pt-2 border-t border-white/5">
                        <span className="text-[10px] text-slate-400">Need to change plans?</span>
                        <button
                          onClick={() => {
                            if(window.confirm('Are you sure you want to cancel this appointment?')) {
                              updateStatus(activeApt.id, 'cancelled')
                              setLastBookedAptId(null)
                            }
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-400 hover:underline"
                        >
                          Cancel Appointment
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Calm Welcome Hero */
                <div className={`p-5 rounded-3xl ${isDark ? 'pebble-card-dark' : 'pebble-card-light'}`}>
                  <div className="w-9 h-9 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold mb-3">
                    <HeartPulse className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-extrabold">Welcome to {clinic.name}</h3>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    Pune's gentle, digital-first dental care. Track live queue wait times and book consultations in under 30 seconds.
                  </p>
                </div>
              )}

              {/* Consistent Primary Book Appointment CTA Button */}
              <button
                onClick={() => {
                  setIsBooking(true)
                  setBookingStep('concern')
                }}
                className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs shadow-[0_12px_28px_rgba(6,182,212,0.35)] transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-200" />
                  <span>{activeApt ? 'Book Another Appointment' : 'Book an Appointment'}</span>
                </div>
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              {/* Clinic & Doctor Info Card */}
              <div className={`p-4 rounded-3xl ${isDark ? 'pebble-card-dark' : 'pebble-card-light'} space-y-3`}>
                <div className="flex items-center gap-3">
                  <img
                    src={clinic.leadDoctor.avatar}
                    alt={clinic.leadDoctor.name}
                    className="w-12 h-12 rounded-2xl object-cover border border-cyan-400/30"
                  />
                  <div>
                    <div className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{clinic.leadDoctor.name}</div>
                    <div className="text-[11px] text-cyan-500 font-semibold">{clinic.leadDoctor.title}</div>
                    <div className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{clinic.leadDoctor.experience}</div>
                  </div>
                </div>
                <div className={`text-[11px] pt-2 border-t ${isDark ? 'border-white/5 text-slate-400' : 'border-slate-100 text-slate-600'} flex items-center justify-between`}>
                  <span>Location: {clinic.location}</span>
                  <span className="text-emerald-500 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Operatory Open
                  </span>
                </div>
              </div>

              {/* Helpful Clinic Info Widgets Grid (Airy & Informative) */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className={`p-3.5 rounded-3xl ${isDark ? 'pebble-card-dark' : 'pebble-card-light'}`}>
                  <div className="flex items-center gap-1.5 text-cyan-500 text-[10px] font-bold uppercase tracking-wider mb-1">
                    <Clock className="w-3.5 h-3.5" /> Clinic Timings
                  </div>
                  <div className={`text-xs font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>10:00 AM – 8:30 PM</div>
                  <div className={`text-[10px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Mon – Sat • Sunday by Appt</div>
                </div>

                <div className={`p-3.5 rounded-3xl ${isDark ? 'pebble-card-dark' : 'pebble-card-light'}`}>
                  <div className="flex items-center gap-1.5 text-emerald-500 text-[10px] font-bold uppercase tracking-wider mb-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Painless Promise
                  </div>
                  <div className={`text-xs font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>Zero-Anxiety Care</div>
                  <div className={`text-[10px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Computerized Gentle Numbing</div>
                </div>
              </div>

              {/* Emergency Hotline Banner */}
              <div className={`p-3.5 rounded-3xl border flex items-center justify-between ${
                isDark 
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-300' 
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-xl bg-rose-500/20 text-rose-500 flex items-center justify-center shrink-0">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold leading-tight">Severe Toothache or Trauma?</div>
                    <div className="text-[10px] opacity-80">Direct Emergency Walk-in Desk available</div>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-1 rounded-xl bg-rose-500 text-white shrink-0">
                  Call Desk
                </span>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  )

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-24 sm:py-24 px-0 sm:px-4">
      {/* Visual Ambient Background Glows */}
      <div className="fixed top-1/4 left-1/2 -translate-x-1/2 w-[350px] sm:w-[500px] h-[500px] rounded-full glow-cyan opacity-40 blur-3xl pointer-events-none" />
      <div className="fixed bottom-10 right-1/4 w-[300px] h-[300px] rounded-full glow-magenta opacity-30 blur-3xl pointer-events-none" />

      <div className="w-full sm:max-w-[400px]">
        {/* Mobile View: Render directly without frame */}
        <div className="block sm:hidden w-full min-h-screen pt-4">
          {innerAppContent}
        </div>

        {/* Desktop View: Render inside sleek tactile iPhone frame */}
        <div className={`hidden sm:block relative w-full h-[790px] rounded-[52px] p-3 transition-all duration-500 ${
          isDark 
            ? 'bg-[#0A0E17] border-[8px] border-[#1F293D] shadow-[0_30px_100px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.2)]' 
            : 'bg-[#F4F7FB] border-[8px] border-[#D9E2EC] shadow-[0_30px_90px_rgba(15,23,42,0.18),inset_0_1px_2px_#ffffff]'
        }`}>
          {/* Dynamic Island */}
          <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full z-30 flex items-center justify-between px-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#111927]" />
            <div className="w-2 h-2 rounded-full bg-cyan-500/70 animate-pulse" />
          </div>

          <div className="w-full h-full rounded-[42px] overflow-y-auto overflow-x-hidden relative">
            {innerAppContent}
          </div>
        </div>
      </div>

      {/* Themed Custom Glass Date Picker Modal for Patient Booking */}
      <ThemedDatePicker
        isOpen={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        selectedDate={bookingDate}
        onSelectDate={(newDate) => {
          setBookingDate(newDate)
          setShowDatePicker(false)
        }}
        minDate={TODAY}
        isDark={isDark}
        title="Appointment Date"
        subtitle="Select current day or future dates"
      />

    </div>
  )
}
