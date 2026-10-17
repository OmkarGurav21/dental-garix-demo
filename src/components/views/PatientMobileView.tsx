import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sparkles, Clock, MapPin, ChevronRight, 
  User, Phone, Check, Calendar, 
  ArrowRight, LogOut, CheckCircle2,
  AlertCircle, ShieldCheck, HeartPulse,
  Ticket, FileText, HelpCircle, PhoneCall,
  Printer, Download, CreditCard, Pill,
  Sun, Moon, X, ExternalLink, Lock
} from 'lucide-react'
import { 
  useQueue, 
  PatientAppointment, 
  getFormattedDate, 
  getAvailableTimeSlots 
} from '../../context/QueueContext'
import { sound } from '../../utils/soundEngine'
import { ThemedDatePicker } from '../common/ThemedDatePicker'
import { PrescriptionPdfModal } from './PrescriptionPdfModal'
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
    clinic, 
    isDark, 
    toggleTheme,
    patientUser, 
    loginPatient, 
    logoutPatient,
    bookAppointment, 
    appointments, 
    myCurrentAppointment, 
    openStaffLogin,
    getQueueAheadForAppointment, 
    updateStatus
  } = useQueue()

  const TODAY = getFormattedDate(0)
  const TOMORROW = getFormattedDate(1)

  // Navigation Tab State inside Mobile App
  const [activeTab, setActiveTab] = useState<'queue' | 'book' | 'history' | 'help'>('queue')

  // Profile Modal & PDF Modal State
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false)
  const [pdfAppointment, setPdfAppointment] = useState<PatientAppointment | null>(null)
  const [whatsappNotifications, setWhatsappNotifications] = useState<boolean>(true)

  // Login form state
  const [loginName, setLoginName] = useState('')
  const [loginPhone, setLoginPhone] = useState('')

  // Booking Flow State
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

  // Active appointment: look up live reactive object from appointments so status updates in real-time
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

  // All historical records for the logged-in patient
  const myAppointments = patientUser 
    ? appointments.filter(a => {
        const cleanUserPhone = patientUser.phone.replace(/\D/g, '')
        const cleanAptPhone = a.phone.replace(/\D/g, '')
        const phoneMatch = cleanUserPhone.length >= 7 && cleanAptPhone.length >= 7 &&
          (cleanUserPhone.endsWith(cleanAptPhone.slice(-10)) || cleanAptPhone.endsWith(cleanUserPhone.slice(-10)))
        const nameMatch = a.patientName.trim().toLowerCase() === patientUser.name.trim().toLowerCase()
        return phoneMatch || nameMatch
      }).sort((a, b) => b.date.localeCompare(a.date))
    : []

  // Patient financial ledger totals
  const totalBilled = myAppointments.reduce((acc, a) => acc + (a.billedAmount || 0), 0)
  const totalPaid = myAppointments.reduce((acc, a) => acc + (a.paidAmount || 0), 0)
  const outstandingDue = Math.max(0, totalBilled - totalPaid)

  // Auto-detect ?viewRx=true or ?rxModal=true from WhatsApp link to automatically launch Prescription PDF
  const rxAutoOpenedRef = useRef<boolean>(false)
  useEffect(() => {
    if (typeof window === 'undefined' || rxAutoOpenedRef.current) return
    const params = new URLSearchParams(window.location.search)
    if (params.get('viewRx') === 'true' || params.get('rxModal') === 'true') {
      const aptWithRx = myAppointments.find(a => a.prescription && a.prescription.medicines.length > 0)
        || appointments.find(a => {
            const cleanUserPhone = (patientUser?.phone || params.get('phone') || '').replace(/\D/g, '')
            const cleanAptPhone = a.phone.replace(/\D/g, '')
            const phoneMatch = cleanUserPhone.length >= 7 && cleanAptPhone.length >= 7 &&
              (cleanUserPhone.endsWith(cleanAptPhone.slice(-10)) || cleanAptPhone.endsWith(cleanUserPhone.slice(-10)))
            return phoneMatch && a.prescription && a.prescription.medicines.length > 0
          })

      if (aptWithRx) {
        rxAutoOpenedRef.current = true
        setActiveTab('history')
        setPdfAppointment(aptWithRx)
      }
    }
  }, [myAppointments, appointments, patientUser?.phone])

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
    <div className={`w-full h-full flex flex-col transition-colors duration-300 relative ${
      isDark ? 'bg-[#080B11] text-white' : 'bg-[#FAFCFF] text-slate-800'
    }`}>
      
      {/* ─────────────────────────────────────────────────────────────
          STATE 1: NOT LOGGED IN -> SIGN IN GATEWAY
      ────────────────────────────────────────────────────────────── */}
      {!patientUser ? (
        <div className="px-6 py-6 flex-1 flex flex-col justify-between overflow-y-auto">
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
                No password required. Your live token, e-prescriptions, and queue updates sync directly to your WhatsApp.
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
                    placeholder="e.g. Rohan Deshmukh"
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
                    placeholder="+91 98220 14589"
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

          {/* Quick Doctor / Staff Security Gate Shortcut */}
          <div className="pt-6 border-t border-white/5 text-center">
            <button
              onClick={() => openStaffLogin('reception')}
              className="text-[11px] text-slate-400 hover:text-cyan-400 font-medium transition-colors flex items-center justify-center gap-1.5 mx-auto"
            >
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Are you clinic staff? <strong className="underline text-cyan-400">Staff PIN Login →</strong></span>
            </button>
          </div>
        </div>
      ) : (

      /* ─────────────────────────────────────────────────────────────
          STATE 2: LOGGED IN PATIENT HUB WITH STICKY BOTTOM NAV
      ────────────────────────────────────────────────────────────── */
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          
          {/* Top Patient Header Bar */}
          <div className={`px-4 pt-3 pb-3 shrink-0 border-b flex items-center justify-between ${
            isDark ? 'border-white/5 bg-[#0A0E17]/80' : 'border-slate-100 bg-white/80'
          } backdrop-blur-md`}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-400/30 flex items-center justify-center font-bold">
                <ToothIcon className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-xs font-black tracking-tight leading-tight">{clinic.name}</h1>
                <div className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Patient Hub
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-xl transition-all ${
                  isDark ? 'bg-white/5 hover:bg-white/10 text-amber-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
                title="Toggle Dark / Light Theme"
              >
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>

              {/* Profile Avatar Pill Button */}
              <button
                onClick={() => setShowProfileModal(true)}
                className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-400 hover:bg-cyan-500/25 transition-all"
                title="Open Profile & Settings"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 text-slate-950 font-black text-[10px] flex items-center justify-center shadow-xs">
                  {patientUser.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-[11px] font-bold">
                  {patientUser.name.split(' ')[0]}
                </span>
              </button>
            </div>
          </div>

          {/* Scrollable Main Body Content for Active Tab */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">

            {/* ═════════════════════════════════════════════════════════
                TAB 1: LIVE QUEUE & TOKEN TRACKER
            ══════════════════════════════════════════════════════════ */}
            {activeTab === 'queue' && (
              <motion.div
                key="tab-queue"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Real-time Status Chime Banner */}
                {isNextUp && (
                  <div className="p-3.5 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-200 flex items-center gap-2.5 animate-pulse">
                    <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 font-black text-sm">
                      1
                    </div>
                    <div>
                      <div className="text-xs font-black uppercase tracking-wider">
                        You're Next Up!
                      </div>
                      <div className="text-[11px] opacity-90 mt-0.5">
                        Please head inside the reception lobby. Operatory will call you in 2 minutes.
                      </div>
                    </div>
                  </div>
                )}

                {isMyTurnNow && (
                  <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 flex items-center gap-2.5 animate-bounce">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0 font-black text-sm">
                      ✓
                    </div>
                    <div>
                      <div className="text-xs font-black uppercase tracking-wider">
                        It's Your Turn Now!
                      </div>
                      <div className="text-[11px] opacity-90 mt-0.5">
                        Please proceed to <strong className="text-white">{activeApt?.chair}</strong>. Doctor is ready.
                      </div>
                    </div>
                  </div>
                )}

                {isChairReadyForMe && !isNextUp && !isMyTurnNow && (
                  <div className="p-3 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-200 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-cyan-400 text-slate-950 flex items-center justify-center shrink-0 font-bold">
                      ✦
                    </div>
                    <div>
                      <div className="text-xs font-black uppercase tracking-wider">
                        {activeApt?.chair} is Ready
                      </div>
                      <div className="text-[11px] opacity-90 mt-0.5">
                        Zero patients ahead of you in this room. Reception will call your token shortly.
                      </div>
                    </div>
                  </div>
                )}

                {/* Active Token Card OR Completed Consultation Card */}
                {activeApt && isAptCompleted ? (
                  /* Completed Visit Card */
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
                      <button
                        onClick={() => setActiveTab('history')}
                        className="text-[11px] font-bold text-cyan-400 hover:underline flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" /> View Prescription & Bill
                      </button>
                      <a
                        href={`https://wa.me/${CLINIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi Apex Dental, I just completed my visit for Token #${activeApt.tokenNumber} (${activeApt.concernTitle}). I have a follow-up question.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] transition-colors"
                      >
                        <WhatsAppIcon className="w-3 h-3" /> Follow-up Chat
                      </a>
                    </div>
                  </div>
                ) : activeApt ? (
                  /* Active Live Token Card */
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

                    {/* Actions: Self Check-in & WhatsApp Share */}
                    <div className="mt-3 pt-3 border-t border-white/10 flex flex-col gap-2">
                      {activeApt.status === 'confirmed' && (
                        <div className="mb-1">
                          <button
                            onClick={() => updateStatus(activeApt.id, 'waiting')}
                            className={`w-full py-3 rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all ${
                              isDark 
                                ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.3)]' 
                                : 'bg-cyan-500 hover:bg-cyan-600 text-white shadow-cyan-500/30'
                            }`}
                          >
                            <MapPin className="w-3.5 h-3.5" /> I'm in the Lobby
                          </button>
                          <p className="text-center text-[9.5px] text-slate-400 mt-1 px-2 font-medium">
                            Tap when arrived so reception knows you're in the clinic.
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
                          <span className="text-[10px] text-slate-400">Need to cancel?</span>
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
                  /* Welcome Hero when no active visit */
                  <div className={`p-5 rounded-3xl ${isDark ? 'pebble-card-dark' : 'pebble-card-light'}`}>
                    <div className="w-9 h-9 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold mb-3">
                      <HeartPulse className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-extrabold">Welcome to {clinic.name}</h3>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      Pune's gentle, digital-first dental care. Live queue tracker eliminates waiting room anxiety.
                    </p>
                    <button
                      onClick={() => setActiveTab('book')}
                      className="mt-4 py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
                    >
                      Book Your Visit <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Primary Book Appointment CTA */}
                <button
                  onClick={() => setActiveTab('book')}
                  className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs shadow-[0_10px_25px_rgba(6,182,212,0.3)] transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-200" />
                    <span>{activeApt ? 'Book Another Visit' : 'Schedule Dental Appointment'}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>

                {/* Lead Doctor & Clinic Card */}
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
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Operatories Open
                    </span>
                  </div>
                </div>

                {/* Quick Info Grid */}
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
                      <ShieldCheck className="w-3.5 h-3.5" /> Gentle Promise
                    </div>
                    <div className={`text-xs font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>Zero-Anxiety Care</div>
                    <div className={`text-[10px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Computerized Numbing</div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ═════════════════════════════════════════════════════════
                TAB 2: BOOKING WORKFLOW
            ══════════════════════════════════════════════════════════ */}
            {activeTab === 'book' && (
              <motion.div
                key="tab-book"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Header with Step Tracker */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-cyan-400">
                    Book Dental Consultation
                  </span>
                  {bookingStep !== 'concern' && (
                    <button
                      onClick={() => setBookingStep('concern')}
                      className="text-[10px] font-bold text-slate-400 hover:text-white"
                    >
                      ← Start Over
                    </button>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  {/* STEP 1: SELECT CONCERN */}
                  {bookingStep === 'concern' && (
                    <motion.div
                      key="book-step-1"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="space-y-3"
                    >
                      <p className="text-[11px] text-slate-400">
                        What brings you in? Doctor will conduct a detailed examination.
                      </p>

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
                        Pick Date & Time Slot <ChevronRight className="w-4 h-4" />
                      </button>
                    </motion.div>
                  )}

                  {/* STEP 2: SELECT DATE & TIME SLOT */}
                  {bookingStep === 'slot' && (
                    <motion.div
                      key="book-step-2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-4"
                    >
                      {/* Selected Concern Summary */}
                      <div className={`p-3.5 rounded-3xl ${isDark ? 'pebble-card-dark' : 'pebble-card-light'}`}>
                        <div className="text-[10px] font-bold text-cyan-400 uppercase">Selected Concern</div>
                        <div className="text-xs font-bold mt-0.5">{selectedConcern.title}</div>
                        <div className="text-[11px] text-slate-400">{clinic.leadDoctor.name} • {selectedConcern.chair}</div>
                      </div>

                      {/* DATE SELECTION */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            1. Select Date
                          </span>
                          <span className="text-[11px] font-bold text-cyan-400">
                            {bookingDate === TODAY ? 'Today' : bookingDate === TOMORROW ? 'Tomorrow' : formatDisplayDate(bookingDate)}
                          </span>
                        </div>

                        {/* Date Pills */}
                        <div className={`flex items-center gap-1 p-1 rounded-full backdrop-blur-2xl transition-all ${
                          isDark ? 'bg-[#0E1524]/85 border border-white/10' : 'bg-slate-100 border border-slate-200'
                        }`}>
                          <button
                            type="button"
                            onClick={() => setBookingDate(TODAY)}
                            className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition-all ${
                              bookingDate === TODAY
                                ? 'bg-cyan-500 text-slate-950 font-bold shadow-xs'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Today
                          </button>
                          <button
                            type="button"
                            onClick={() => setBookingDate(TOMORROW)}
                            className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition-all ${
                              bookingDate === TOMORROW
                                ? 'bg-cyan-500 text-slate-950 font-bold shadow-xs'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Tomorrow
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowDatePicker(true)}
                            className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center justify-center gap-1 ${
                              bookingDate !== TODAY && bookingDate !== TOMORROW
                                ? 'bg-cyan-500 text-slate-950 font-bold shadow-xs'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            <Calendar className="w-3 h-3" />
                            <span>{bookingDate !== TODAY && bookingDate !== TOMORROW ? formatDisplayDate(bookingDate) : 'Pick Date'}</span>
                          </button>
                        </div>
                      </div>

                      {/* TIME SLOTS */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            2. Guaranteed Time Slot
                          </span>
                          <span className="text-[10px] text-cyan-400 font-semibold">
                            3 Operatories Running
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {slots.map((slot) => {
                            const isSelected = selectedSlot === slot
                            const isThisChairTaken = appointments.some(
                              a => a.date === bookingDate && 
                                  a.timeSlot === slot && 
                                  a.chair === selectedConcern.chair && 
                                  a.status !== 'cancelled'
                            )
                            return (
                              <button
                                key={slot}
                                type="button"
                                disabled={isThisChairTaken}
                                onClick={() => !isThisChairTaken && setSelectedSlot(slot)}
                                className={`p-2.5 rounded-2xl text-xs font-semibold text-center transition-all ${
                                  isThisChairTaken
                                    ? 'opacity-40 cursor-not-allowed bg-white/5 text-slate-500'
                                    : isSelected
                                      ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_15px_rgba(6,182,212,0.35)]'
                                      : isDark ? 'bg-white/5 hover:bg-white/10 text-slate-300' : 'bg-white border border-slate-200 text-slate-700'
                                }`}
                              >
                                <div>{slot}</div>
                                <div className="text-[9px] opacity-75 mt-0.5">
                                  {isThisChairTaken ? 'Full' : 'Available'}
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      <button
                        onClick={handleConfirmBooking}
                        className="w-full py-3.5 px-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-[0_10px_25px_rgba(6,182,212,0.35)] transition-all flex items-center justify-center gap-1.5 mt-2"
                      >
                        Confirm Appointment & Live Token <Sparkles className="w-4 h-4" />
                      </button>
                    </motion.div>
                  )}

                  {/* STEP 3: CONFIRMED CARD */}
                  {bookingStep === 'confirmed' && (
                    <motion.div
                      key="book-step-3"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-4 pt-1"
                    >
                      {(() => {
                        const displayApt = liveLastBooked || activeApt
                        return (
                          <div className={`p-5 rounded-[32px] text-center border transition-all ${
                            isDark 
                              ? 'bg-gradient-to-b from-[#162235]/90 to-[#0F1624]/90 border-cyan-400/40 shadow-xl' 
                              : 'bg-white border-cyan-300 shadow-xl'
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

                            <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-2 text-left">
                              <div className={`p-2.5 rounded-2xl ${isDark ? 'bg-black/30' : 'bg-slate-50'}`}>
                                <div className="text-[9px] uppercase font-bold text-slate-400">Date</div>
                                <div className="font-mono-num text-xs font-bold text-cyan-400">
                                  {formatDisplayDate(displayApt?.date || '')}
                                </div>
                              </div>
                              <div className={`p-2.5 rounded-2xl ${isDark ? 'bg-black/30' : 'bg-slate-50'}`}>
                                <div className="text-[9px] uppercase font-bold text-slate-400">Slot</div>
                                <div className="font-mono-num text-xs font-bold text-emerald-400">
                                  {displayApt?.timeSlot}
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => setActiveTab('queue')}
                              className="w-full mt-4 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                            >
                              Track Live in Queue <Ticket className="w-4 h-4" />
                            </button>
                          </div>
                        )
                      })()}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* ═════════════════════════════════════════════════════════
                TAB 3: MY HISTORY, E-PRESCRIPTIONS & INSTALLMENTS
            ══════════════════════════════════════════════════════════ */}
            {activeTab === 'history' && (
              <motion.div
                key="tab-history"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-cyan-400">
                    Clinical History & e-Prescriptions
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Your complete dental visit records, verified doctor notes, and digital prescriptions.
                  </p>
                </div>

                {myAppointments.length === 0 ? (
                  <div className={`p-6 rounded-3xl text-center border ${
                    isDark ? 'bg-white/5 border-white/5 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}>
                    <FileText className="w-8 h-8 mx-auto mb-2 text-cyan-400 opacity-60" />
                    <div className="text-xs font-bold text-white">No Previous Visits Recorded Yet</div>
                    <div className="text-[10px] mt-1 leading-relaxed">
                      Your future clinical notes, digital prescriptions (e-Rx), and payment receipts will appear here automatically.
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className={`p-4 rounded-3xl border transition-all ${
                          isDark 
                            ? 'bg-[#0E1524]/90 border-white/10 hover:border-cyan-500/30' 
                            : 'bg-white border-slate-200 hover:border-cyan-400 shadow-xs'
                        }`}
                      >
                        {/* Record Header */}
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
                              {formatDisplayDate(apt.date)} • {apt.timeSlot}
                            </span>
                            <h4 className="text-xs font-extrabold mt-0.5">{apt.concernTitle}</h4>
                            <div className="text-[10px] text-slate-400">{apt.chair}</div>
                          </div>
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            apt.status === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : apt.status === 'in_chair'
                                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          }`}>
                            {apt.status === 'completed' ? 'Completed' : apt.status === 'in_chair' ? 'In Chair' : 'Upcoming'}
                          </span>
                        </div>

                        {/* Doctor Notes */}
                        {apt.notes && (
                          <div className={`mt-3 p-2.5 rounded-2xl text-[11px] ${
                            isDark ? 'bg-black/30 text-slate-300' : 'bg-slate-50 text-slate-700'
                          }`}>
                            <span className="font-bold text-cyan-400 block text-[9.5px] uppercase">Clinical Diagnosis:</span>
                            {apt.notes}
                          </div>
                        )}

                        {/* Prescription Section with PDF Button */}
                        {apt.prescription && apt.prescription.medicines.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-white/5 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                <Pill className="w-3 h-3 text-cyan-400" /> Prescribed Medicines ({apt.prescription.medicines.length})
                              </span>
                              
                              {/* Open Official Printable PDF Prescription Modal */}
                              <button
                                onClick={() => setPdfAppointment(apt)}
                                className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 bg-cyan-500/10 hover:bg-cyan-500/20 px-2 py-0.5 rounded-lg transition-colors"
                              >
                                <Printer className="w-3 h-3" /> View / Print PDF Rx
                              </button>
                            </div>

                            <div className="space-y-1.5">
                              {apt.prescription.medicines.map((med, idx) => (
                                <div
                                  key={idx}
                                  className={`p-2 rounded-xl text-[10px] flex items-center justify-between ${
                                    isDark ? 'bg-white/5' : 'bg-slate-50'
                                  }`}
                                >
                                  <div>
                                    <strong className="text-white font-bold">{med.name}</strong>
                                    <span className="text-slate-400 ml-1.5">({med.dosage})</span>
                                  </div>
                                  <div className="text-cyan-400 font-medium">
                                    {med.timing} • {med.days}d
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Billing & Installment Status */}
                        {apt.billedAmount && apt.billedAmount > 0 && (
                          <div className={`mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-[11px]`}>
                            <div className="flex items-center gap-1.5">
                              <CreditCard className="w-3.5 h-3.5 text-cyan-400" />
                              <span className="text-slate-400">Total Billed:</span>
                              <strong className="text-white font-mono-num">₹{apt.billedAmount.toLocaleString('en-IN')}</strong>
                            </div>
                            <div className="text-[10px]">
                              {apt.paidAmount && apt.paidAmount >= apt.billedAmount ? (
                                <span className="text-emerald-400 font-bold">✓ Fully Settled</span>
                              ) : (
                                <span className="text-amber-400 font-bold">
                                  Paid ₹{(apt.paidAmount || 0).toLocaleString('en-IN')} • Due ₹{((apt.billedAmount || 0) - (apt.paidAmount || 0)).toLocaleString('en-IN')}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ═════════════════════════════════════════════════════════
                TAB 4: HELP, EMERGENCY & CLINIC CARE
            ══════════════════════════════════════════════════════════ */}
            {activeTab === 'help' && (
              <motion.div
                key="tab-help"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-cyan-400">
                    Patient Support & Concierge
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Need assistance or experiencing dental emergency? We are here to help.
                  </p>
                </div>

                {/* Severe Toothache Emergency Banner */}
                <div className={`p-4 rounded-3xl border flex items-center justify-between ${
                  isDark 
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-200' 
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-rose-500/20 text-rose-500 flex items-center justify-center shrink-0">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold leading-tight">Severe Toothache or Trauma?</div>
                      <div className="text-[10px] opacity-80 mt-0.5">Direct emergency line to duty dentist</div>
                    </div>
                  </div>
                  <a
                    href={`tel:+918329650472`}
                    className="text-[10px] font-bold px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white shrink-0 flex items-center gap-1 transition-colors"
                  >
                    <PhoneCall className="w-3 h-3" /> Call Desk
                  </a>
                </div>

                {/* Direct WhatsApp Concierge Card */}
                <div className={`p-4 rounded-3xl border transition-all ${
                  isDark 
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300' 
                    : 'bg-emerald-50 border-emerald-300 text-emerald-950'
                }`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                      <WhatsAppIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold">Apex Dental WhatsApp Concierge</h4>
                      <p className="text-[10px] opacity-80">Instant replies during clinic hours</p>
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/${CLINIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi Apex Dental, I am ${patientUser.name}. I need help with my appointment/treatment.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" /> Start WhatsApp Chat
                  </a>
                </div>

                {/* Clinic Location & Directions */}
                <div className={`p-4 rounded-3xl ${isDark ? 'pebble-card-dark' : 'pebble-card-light'} space-y-3`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-bold">Clinic Address</span>
                    </div>
                    <span className="text-[10px] text-cyan-400 font-bold">Pune, MH</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Apex Dental Studio, 3rd Floor, Metro Vista, Fergusson College Road, Shivajinagar, Pune 411005
                  </p>
                  <a
                    href="https://maps.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 text-[10px] font-bold text-cyan-400 hover:underline pt-1`}
                  >
                    Get Driving Directions <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* Staff Access Protected Portal */}
                <div className="pt-2 text-center">
                  <button
                    onClick={() => openStaffLogin('reception')}
                    className="text-[11px] text-slate-400 hover:text-cyan-400 font-medium transition-colors flex items-center justify-center gap-1.5 mx-auto"
                  >
                    <Lock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Clinic Staff Member? <strong className="underline text-cyan-400">Staff PIN Login →</strong></span>
                  </button>
                </div>
              </motion.div>
            )}

          </div>

          {/* ═════════════════════════════════════════════════════════
              STICKY BOTTOM NAVIGATION BAR (HIGH CRAFT)
          ══════════════════════════════════════════════════════════ */}
          <div className={`shrink-0 border-t backdrop-blur-2xl px-2 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] z-20 transition-all ${
            isDark 
              ? 'bg-[#080B11]/95 border-white/10' 
              : 'bg-white/95 border-slate-200 shadow-[0_-8px_25px_rgba(0,0,0,0.06)]'
          }`}>
            <div className="flex items-center justify-around max-w-sm mx-auto">
              {/* Tab 1: Live Queue */}
              <button
                type="button"
                onClick={() => setActiveTab('queue')}
                className={`flex-1 py-1 px-1 flex flex-col items-center justify-center gap-1 transition-all relative ${
                  activeTab === 'queue'
                    ? 'text-cyan-400 font-bold'
                    : 'text-slate-400 hover:text-slate-200 font-medium'
                }`}
              >
                <div className="relative">
                  <Ticket className="w-5 h-5" />
                  {activeApt && activeApt.status !== 'completed' && activeApt.status !== 'cancelled' && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  )}
                </div>
                <span className="text-[10px] tracking-tight">Queue</span>
                {activeTab === 'queue' && (
                  <motion.div
                    layoutId="activeBottomTabPill"
                    className="w-4 h-0.5 rounded-full bg-cyan-400 mt-0.5"
                    transition={{ type: 'spring', duration: 0.35 }}
                  />
                )}
              </button>

              {/* Tab 2: Book Visit */}
              <button
                type="button"
                onClick={() => setActiveTab('book')}
                className={`flex-1 py-1 px-1 flex flex-col items-center justify-center gap-1 transition-all relative ${
                  activeTab === 'book'
                    ? 'text-cyan-400 font-bold'
                    : 'text-slate-400 hover:text-slate-200 font-medium'
                }`}
              >
                <Calendar className="w-5 h-5" />
                <span className="text-[10px] tracking-tight">Book</span>
                {activeTab === 'book' && (
                  <motion.div
                    layoutId="activeBottomTabPill"
                    className="w-4 h-0.5 rounded-full bg-cyan-400 mt-0.5"
                    transition={{ type: 'spring', duration: 0.35 }}
                  />
                )}
              </button>

              {/* Tab 3: History & Prescriptions */}
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`flex-1 py-1 px-1 flex flex-col items-center justify-center gap-1 transition-all relative ${
                  activeTab === 'history'
                    ? 'text-cyan-400 font-bold'
                    : 'text-slate-400 hover:text-slate-200 font-medium'
                }`}
              >
                <FileText className="w-5 h-5" />
                <span className="text-[10px] tracking-tight">Records & e-Rx</span>
                {activeTab === 'history' && (
                  <motion.div
                    layoutId="activeBottomTabPill"
                    className="w-4 h-0.5 rounded-full bg-cyan-400 mt-0.5"
                    transition={{ type: 'spring', duration: 0.35 }}
                  />
                )}
              </button>

              {/* Tab 4: Help & Emergency */}
              <button
                type="button"
                onClick={() => setActiveTab('help')}
                className={`flex-1 py-1 px-1 flex flex-col items-center justify-center gap-1 transition-all relative ${
                  activeTab === 'help'
                    ? 'text-cyan-400 font-bold'
                    : 'text-slate-400 hover:text-slate-200 font-medium'
                }`}
              >
                <HelpCircle className="w-5 h-5" />
                <span className="text-[10px] tracking-tight">Help</span>
                {activeTab === 'help' && (
                  <motion.div
                    layoutId="activeBottomTabPill"
                    className="w-4 h-0.5 rounded-full bg-cyan-400 mt-0.5"
                    transition={{ type: 'spring', duration: 0.35 }}
                  />
                )}
              </button>
            </div>
          </div>

        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          PATIENT PROFILE & ACCOUNT MODAL (TOP AVATAR CLICK)
      ────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showProfileModal && patientUser && (
          <div className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className={`w-full max-w-sm rounded-[32px] p-6 relative border shadow-2xl ${
                isDark ? 'bg-[#0E1524] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <button
                onClick={() => setShowProfileModal(false)}
                className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Profile Card Header */}
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-500 text-slate-950 font-black text-xl flex items-center justify-center shadow-lg">
                  {patientUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-black tracking-tight truncate">{patientUser.name}</h3>
                  <div className="text-xs text-slate-400">{patientUser.phone}</div>
                  <span className="inline-flex items-center gap-1 text-[9.5px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full mt-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    Verified Clinical Record
                  </span>
                </div>
              </div>

              {/* Patient UHID & Recorded Visits */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className={`p-2.5 rounded-2xl ${isDark ? 'bg-black/30 border border-white/5' : 'bg-slate-50 border border-slate-200'}`}>
                  <div className="text-[9px] uppercase font-bold text-slate-400">Clinical UHID</div>
                  <div className="font-mono-num text-xs font-bold text-cyan-400 mt-0.5">
                    APEX-PT-{patientUser.phone.replace(/\D/g, '').slice(-4) || '2026'}
                  </div>
                </div>
                <div className={`p-2.5 rounded-2xl ${isDark ? 'bg-black/30 border border-white/5' : 'bg-slate-50 border border-slate-200'}`}>
                  <div className="text-[9px] uppercase font-bold text-slate-400">Total Visits</div>
                  <div className="font-mono-num text-xs font-bold text-white mt-0.5">
                    {myAppointments.length} Consultations
                  </div>
                </div>
              </div>

              {/* Clinical Vitals & Allergy Alert (Critical for Dental Ops) */}
              <div className={`p-3 rounded-2xl mb-3 space-y-2 border ${
                isDark ? 'bg-white/[0.02] border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <span className="flex items-center gap-1 text-cyan-400">
                    <HeartPulse className="w-3 h-3" /> Medical Alerts & Vitals
                  </span>
                  <span className="text-emerald-400">Verified Fit</span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <div className="flex items-center gap-1 text-slate-300">
                    <span className="text-slate-400">Allergies:</span>
                    <strong className="text-emerald-400 font-bold">NKDA</strong>
                  </div>
                  <div className="flex items-center gap-1 text-slate-300">
                    <span className="text-slate-400">Blood:</span>
                    <strong className="text-white font-mono-num font-bold">O+ (Rh+)</strong>
                  </div>
                  <div className="col-span-2 text-[10px] text-slate-400 pt-0.5">
                    Condition: <span className="text-slate-300 font-medium">Non-Hypertensive • Non-Diabetic</span>
                  </div>
                </div>
              </div>

              {/* Financial Health / Account Ledger */}
              <div className={`p-3 rounded-2xl mb-3 border ${
                isDark ? 'bg-white/[0.02] border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  <span className="flex items-center gap-1 text-cyan-400">
                    <CreditCard className="w-3 h-3" /> Account Ledger
                  </span>
                  {outstandingDue === 0 ? (
                    <span className="text-emerald-400 font-bold">✓ Zero Dues</span>
                  ) : (
                    <span className="text-amber-400 font-bold">₹{outstandingDue.toLocaleString('en-IN')} Due</span>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">Total Billed: <strong className="text-white font-mono-num">₹{totalBilled.toLocaleString('en-IN')}</strong></span>
                  <span className="text-slate-400 text-[11px]">Settled: <strong className="text-emerald-400 font-mono-num">₹{totalPaid.toLocaleString('en-IN')}</strong></span>
                </div>
              </div>

              {/* Quick Jump: View Digital Prescriptions & Invoices */}
              <button
                onClick={() => {
                  setShowProfileModal(false)
                  setActiveTab('history')
                }}
                className="w-full py-2.5 px-3 rounded-2xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 font-bold text-xs flex items-center justify-between mb-3 transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> View All Prescriptions & Invoices
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              {/* WhatsApp Live Alerts Sync Toggle */}
              <div className={`p-2.5 rounded-2xl flex items-center justify-between mb-4 ${
                isDark ? 'bg-white/5' : 'bg-slate-50'
              }`}>
                <div className="flex items-center gap-2">
                  <WhatsAppIcon className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-medium">WhatsApp Live Alerts</span>
                </div>
                <button
                  onClick={() => setWhatsappNotifications(prev => !prev)}
                  className={`w-9 h-5 rounded-full transition-colors relative p-0.5 ${
                    whatsappNotifications ? 'bg-emerald-500' : 'bg-slate-600'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    whatsappNotifications ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Sign Out Button */}
              <button
                onClick={() => {
                  logoutPatient()
                  setShowProfileModal(false)
                }}
                className="w-full py-2.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out of Patient Portal
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─────────────────────────────────────────────────────────────
          OFFICIAL PRINTABLE PDF PRESCRIPTION MODAL
      ────────────────────────────────────────────────────────────── */}
      {pdfAppointment && pdfAppointment.prescription && (
        <PrescriptionPdfModal
          isOpen={!!pdfAppointment}
          onClose={() => setPdfAppointment(null)}
          patient={pdfAppointment}
          medicines={pdfAppointment.prescription.medicines}
          notes={pdfAppointment.notes || pdfAppointment.prescription.notes}
          doctorName={pdfAppointment.prescription.doctorName || clinic.leadDoctor.name}
          date={pdfAppointment.prescription.issuedAt || formatDisplayDate(pdfAppointment.date)}
        />
      )}

    </div>
  )

  return (
    <>
      {/* Mobile View: Render edge-to-edge as a native mobile app without outer centering padding */}
      <div className={`block sm:hidden fixed inset-0 z-20 w-full h-full overflow-hidden ${
        isDark ? 'bg-[#080B11]' : 'bg-[#FAFCFF]'
      }`}>
        {innerAppContent}
      </div>

      {/* Desktop View: Render centered inside sleek tactile iPhone frame */}
      <div className="hidden sm:flex flex-col items-center justify-center min-h-screen py-8 px-4">
        {/* Visual Ambient Background Glows */}
        <div className="fixed top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full glow-cyan opacity-40 blur-3xl pointer-events-none" />
        <div className="fixed bottom-10 right-1/4 w-[300px] h-[300px] rounded-full glow-magenta opacity-30 blur-3xl pointer-events-none" />

        <div className="w-full max-w-[410px]">
          <div className={`relative w-full h-[810px] rounded-[52px] p-3 transition-all duration-500 ${
            isDark 
              ? 'bg-[#0A0E17] border-[8px] border-[#1F293D] shadow-[0_30px_100px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.2)]' 
              : 'bg-[#F4F7FB] border-[8px] border-[#D9E2EC] shadow-[0_30px_90px_rgba(15,23,42,0.18),inset_0_1px_2px_#ffffff]'
          }`}>
            {/* Dynamic Island */}
            <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full z-30 flex items-center justify-between px-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#111927]" />
              <div className="w-2 h-2 rounded-full bg-cyan-500/70 animate-pulse" />
            </div>

            <div className="w-full h-full rounded-[42px] overflow-hidden relative">
              {innerAppContent}
            </div>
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
    </>
  )
}
