import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, UserCheck, Clock, Plus, ChevronRight, 
  Search, Play, AlertCircle, TrendingUp, Sparkles, 
  Activity, CheckCircle2, RotateCcw, X, ShieldAlert,
  Calendar, ChevronLeft, Edit2
} from 'lucide-react'
import { useQueue, PatientAppointment, getFormattedDate, getAvailableTimeSlots } from '../../context/QueueContext'
import { ThemedDatePicker } from '../common/ThemedDatePicker'
import { ThemedDropdown } from '../common/ThemedDropdown'
import { PatientProfileDrawer } from './PatientProfileDrawer'
import { 
  getPatientTokenWhatsAppLink, 
  getCallChairWhatsAppLink, 
  WhatsAppIcon 
} from '../../utils/whatsapp'

interface PendingActionModal {
  type: 'call_in_chair' | 'finish_session' | 'mark_arrived' | 'revert_to_waiting' | 'cancel_booking'
  appointment: PatientAppointment
}

export const ReceptionDashboardView: React.FC = () => {
  const { 
    clinic, isDark, appointments, currentToken, selectedDate, setSelectedDate,
    updateStatus, updateAppointmentDetails, addWalkIn, waitingCount, completedCount 
  } = useQueue()

  const [search, setSearch] = useState('')
  const [filterChair, setFilterChair] = useState<string>('all')
  const [walkInName, setWalkInName] = useState('')
  const [walkInPhone, setWalkInPhone] = useState('')
  const [walkInDate, setWalkInDate] = useState<string>(getFormattedDate(0))
  const [walkInTimeSlot, setWalkInTimeSlot] = useState<string>('')
  const [showWalkInModal, setShowWalkInModal] = useState(false)
  const [showWalkInDatePickerModal, setShowWalkInDatePickerModal] = useState(false)
  const [selectedConcernId, setSelectedConcernId] = useState(clinic.concerns[0].id)
  const [showDatePickerModal, setShowDatePickerModal] = useState(false)

  // Patient Profile Drawer State
  const [selectedPatientForDrawer, setSelectedPatientForDrawer] = useState<PatientAppointment | null>(null)

  // Fail-Safe Confirmation Modal State
  const [pendingAction, setPendingAction] = useState<PendingActionModal | null>(null)
  const [appointmentToEdit, setAppointmentToEdit] = useState<PatientAppointment | null>(null)
  const [editDate, setEditDate] = useState<string>('')
  const [editTimeSlot, setEditTimeSlot] = useState<string>('')
  const [showEditDatePickerModal, setShowEditDatePickerModal] = useState(false)

  const TODAY = getFormattedDate(0)
  const YESTERDAY = getFormattedDate(-1)
  const TOMORROW = getFormattedDate(1)

  // Filter appointments for the currently selected date
  const dateAppointments = appointments.filter(a => a.date === selectedDate)

  const timeToMinutes = (timeStr: string) => {
    if (!timeStr) return 0;
    const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return 0;
    let [, h, m, mod] = match;
    let hours = parseInt(h, 10);
    let minutes = parseInt(m, 10);
    if (mod.toUpperCase() === 'PM' && hours < 12) hours += 12;
    if (mod.toUpperCase() === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  }

  const filtered = dateAppointments.filter(a => {
    const matchesSearch = a.patientName.toLowerCase().includes(search.toLowerCase()) || 
                          a.tokenNumber.toString().includes(search)
    const matchesChair = filterChair === 'all' || a.chair === filterChair || a.chair.includes(filterChair)
    return matchesSearch && matchesChair
  }).sort((a, b) => timeToMinutes(a.timeSlot) - timeToMinutes(b.timeSlot))

  const isToday = selectedDate === TODAY
  const isPast = selectedDate < TODAY
  const isFuture = selectedDate > TODAY

  const handleAddWalkIn = (e: React.FormEvent) => {
    e.preventDefault()
    addWalkIn(walkInName.trim(), selectedConcernId, walkInPhone.trim(), walkInDate, walkInTimeSlot)
    setWalkInName('')
    setWalkInPhone('')
    setWalkInDate(TODAY)
    setWalkInTimeSlot('')
    setShowWalkInModal(false)
  }

  // Next patient eligible to be called (only for today)
  const nextEligible = isToday ? (
    dateAppointments.find(a => a.status === 'waiting') || 
    dateAppointments.find(a => a.status === 'confirmed')
  ) : null

  // Execute confirmed action
  const executePendingAction = () => {
    if (!pendingAction) return
    const { type, appointment } = pendingAction

    if (type === 'call_in_chair') {
      updateStatus(appointment.id, 'in_chair')
    } else if (type === 'finish_session') {
      updateStatus(appointment.id, 'completed')
    } else if (type === 'mark_arrived') {
      updateStatus(appointment.id, 'waiting')
    } else if (type === 'revert_to_waiting') {
      updateStatus(appointment.id, 'waiting')
    } else if (type === 'cancel_booking') {
      updateStatus(appointment.id, 'cancelled')
    }
    setPendingAction(null)
  }

  return (
    <div className="min-h-screen pt-6 pb-16 px-4 sm:px-8 max-w-[1440px] mx-auto">
      
      {/* Background Mesh Glows */}
      <div className="fixed top-20 right-10 w-[500px] h-[400px] rounded-full glow-cyan opacity-25 blur-3xl pointer-events-none" />
      <div className="fixed bottom-10 left-10 w-[450px] h-[350px] rounded-full glow-magenta opacity-20 blur-3xl pointer-events-none" />

      {/* Header & Fixed-Position Day-Selector Navigation Bar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center mb-8">
        
        {/* Left Column (Cols 1-4): Title & Badge */}
        <div className="xl:col-span-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Clinical Operations</span>
            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-extrabold border ${
              isToday 
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                : isPast 
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                  : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
            }`}>
              {isToday ? 'Live Today' : isPast ? 'Archive View' : 'Advance Schedule'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            Reception Control Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {clinic.name} • {clinic.location}
          </p>
        </div>

        {/* Center Column (Cols 5-8): Fixed-Width Fluid Date Pill Bar (Zero Shifting) */}
        <div className="xl:col-span-5 flex justify-center">
          <div className={`flex items-center gap-1 p-1 rounded-full backdrop-blur-2xl transition-all duration-300 ${
            isDark 
              ? 'bg-[#0E1524]/85 border border-white/10 shadow-[0_12px_30px_rgba(0,0,0,0.4)]' 
              : 'bg-white/85 border border-slate-200/80 shadow-[0_12px_30px_rgba(15,23,42,0.08)]'
          }`}>
            
            {/* Yesterday Pill */}
            <button
              onClick={() => setSelectedDate(YESTERDAY)}
              className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                selectedDate === YESTERDAY
                  ? isDark ? 'text-white' : 'text-slate-900'
                  : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {selectedDate === YESTERDAY && (
                <motion.div
                  layoutId="activeDatePill"
                  className={`absolute inset-0 rounded-full ${
                    isDark 
                      ? 'bg-cyan-500/20 border border-cyan-400/30' 
                      : 'bg-white shadow-xs border border-slate-200'
                  }`}
                  transition={{ type: 'spring', duration: 0.5 }}
                />
              )}
              <span className="relative z-10">Yesterday</span>
            </button>

            {/* Today Pill */}
            <button
              onClick={() => setSelectedDate(TODAY)}
              className={`relative flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                selectedDate === TODAY
                  ? isDark ? 'text-white' : 'text-slate-900'
                  : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {selectedDate === TODAY && (
                <motion.div
                  layoutId="activeDatePill"
                  className={`absolute inset-0 rounded-full ${
                    isDark 
                      ? 'bg-cyan-500/20 border border-cyan-400/30' 
                      : 'bg-white shadow-xs border border-slate-200'
                  }`}
                  transition={{ type: 'spring', duration: 0.5 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Today
              </span>
            </button>

            {/* Tomorrow Pill */}
            <button
              onClick={() => setSelectedDate(TOMORROW)}
              className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                selectedDate === TOMORROW
                  ? isDark ? 'text-white' : 'text-slate-900'
                  : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {selectedDate === TOMORROW && (
                <motion.div
                  layoutId="activeDatePill"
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

            {/* Themed Interactive Calendar Button */}
            <button
              type="button"
              onClick={() => setShowDatePickerModal(true)}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                !isToday && selectedDate !== YESTERDAY && selectedDate !== TOMORROW
                  ? isDark ? 'text-white' : 'text-slate-900'
                  : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {!isToday && selectedDate !== YESTERDAY && selectedDate !== TOMORROW && (
                <motion.div
                  layoutId="activeDatePill"
                  className={`absolute inset-0 rounded-full ${
                    isDark 
                      ? 'bg-cyan-500/20 border border-cyan-400/30' 
                      : 'bg-white shadow-xs border border-slate-200'
                  }`}
                  transition={{ type: 'spring', duration: 0.5 }}
                />
              )}
              <Calendar className="w-3.5 h-3.5 relative z-10 text-cyan-400" />
              <span className="relative z-10 font-mono-num text-[11px]">
                {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-')}
              </span>
            </button>

          </div>
        </div>

        {/* Right Column (Cols 9-12): Fixed-Width Action Buttons */}
        <div className="xl:col-span-3 flex items-center xl:justify-end gap-3 min-h-[44px]">
          {isToday && (
            <button
              onClick={() => setShowWalkInModal(true)}
              className={`px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs shrink-0 ${
                isDark 
                  ? 'bg-white/10 hover:bg-white/15 text-white border border-white/10' 
                  : 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200'
              }`}
            >
              <Plus className="w-4 h-4 text-cyan-400" />
              Walk-in
            </button>
          )}

          {isToday ? (
            <button
              onClick={() => {
                if (nextEligible) {
                  setPendingAction({
                    type: 'call_in_chair',
                    appointment: nextEligible
                  })
                }
              }}
              disabled={!nextEligible}
              className={`px-4 py-2.5 rounded-2xl font-bold text-xs transition-all flex items-center gap-2 shadow-md shrink-0 ${
                nextEligible
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-[0_10px_25px_rgba(6,182,212,0.35)]'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Advance: {nextEligible ? `#${nextEligible.tokenNumber}` : 'Done'}
            </button>
          ) : (
            <div className={`px-4 py-2 rounded-2xl text-xs font-bold border shrink-0 ${
              isDark ? 'bg-white/5 border-white/10 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}>
              {new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          )}
        </div>
      </div>

      {/* Juicelab Inspired Glowing Metric Cards (Dynamic for Selected Day) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        {/* Card 1: Currently In Consultation */}
        <div className={`p-5 rounded-[32px] relative overflow-hidden transition-all ${isDark ? 'glass-panel-dark' : 'glass-panel-light'}`}>
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">
              {isToday ? 'Active Token (Room)' : 'Scheduled / Peak'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="font-mono-num text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
            {isToday ? `#${currentToken}` : `${dateAppointments.length} Bookings`}
          </div>
          <div className="text-xs text-slate-400 mt-2 flex items-center gap-1.5">
            {isToday ? (
              <>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                Room Active (In Consultation)
              </>
            ) : isPast ? (
              <span>Historical Visit Log</span>
            ) : (
              <span>Upcoming Advance Slots</span>
            )}
          </div>
        </div>

        {/* Card 2: Waiting Room Lobby */}
        <div className={`p-5 rounded-[32px] relative overflow-hidden transition-all ${isDark ? 'glass-panel-dark' : 'glass-panel-light'}`}>
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">
              {isToday ? 'Waiting in Lobby' : isPast ? 'Completed Queue' : 'Pre-Confirmed'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="font-mono-num text-4xl font-extrabold text-amber-400">
            {isToday ? waitingCount : dateAppointments.length} <span className="text-sm font-normal text-slate-400">Patients</span>
          </div>
          <div className="text-xs text-slate-400 mt-2">
            {isToday ? 'Average Wait: ~9 mins' : isPast ? 'Zero queue backlog' : 'WhatsApp reminders queued'}
          </div>
        </div>

        {/* Card 3: Completed Today */}
        <div className={`p-5 rounded-[32px] relative overflow-hidden transition-all ${isDark ? 'glass-panel-dark' : 'glass-panel-light'}`}>
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Completed Sessions</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="font-mono-num text-4xl font-extrabold text-emerald-400">
            {isToday ? completedCount + 18 : isPast ? dateAppointments.length : 0} <span className="text-sm font-normal text-slate-400">Patients</span>
          </div>
          <div className="text-xs text-emerald-400/90 mt-2 flex items-center gap-1 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" /> 96% On-Time Adherence
          </div>
        </div>

        {/* Card 4: Room Utilization */}
        <div className={`p-5 rounded-[32px] relative overflow-hidden transition-all ${isDark ? 'glass-panel-dark' : 'glass-panel-light'}`}>
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Clinic Utilization</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="font-mono-num text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            {isToday ? '94.2%' : isPast ? '91.8%' : 'Planned'}
          </div>
          <div className="text-xs text-slate-400 mt-2">
            {clinic.chairs.length} Consultation Rooms Active
          </div>
        </div>

      </div>

      {/* Main Container / Queue Management Area */}
      <div className={`rounded-[36px] overflow-hidden p-6 sm:p-8 transition-all ${isDark ? 'glass-panel-dark' : 'glass-panel-light'}`}>
        
        {/* Table Filters & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search patient name, phone, or token #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs outline-none transition-all ${
                isDark 
                  ? 'bg-black/30 border border-white/10 text-white focus:border-cyan-400' 
                  : 'bg-white border border-slate-200 text-slate-900 focus:border-cyan-400 shadow-xs'
              }`}
            />
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            {['all', ...clinic.chairs].map((ch) => (
              <button
                key={ch}
                onClick={() => setFilterChair(ch)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  filterChair === ch
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-xs'
                    : isDark ? 'bg-white/5 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {ch === 'all' ? 'All Rooms' : ch}
              </button>
            ))}
          </div>
        </div>

        {/* ── Responsive Queue Squircle Card Rows (With Generous Space for Status & Actions) ── */}
        <div className="space-y-3">
          
          {/* Column Header Titles with Rebalanced Widths */}
          <div className="hidden xl:grid grid-cols-12 gap-4 px-5 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <div className="col-span-1">Token</div>
            <div className="col-span-2">Patient Info</div>
            <div className="col-span-2">Concern / Symptom</div>
            <div className="col-span-2">Room & Slot</div>
            <div className="col-span-2 text-center">Status</div>
            <div className="col-span-3 text-right">Actions (Protected)</div>
          </div>

          {filtered.length === 0 ? (
            <div className={`py-12 text-center rounded-[28px] ${isDark ? 'bg-white/[0.02]' : 'bg-slate-50'}`}>
              <div className="text-sm font-bold text-slate-400">No appointments recorded for this date.</div>
              <div className="text-xs text-slate-500 mt-1">Use "+ Add Walk-in" or select another day from the bar above.</div>
            </div>
          ) : (
            filtered.map((item) => {
              const isInChair = item.status === 'in_chair'
              const isWaiting = item.status === 'waiting'
              const isCompleted = item.status === 'completed'
              const isConfirmed = item.status === 'confirmed'

              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 rounded-[26px] transition-all flex flex-col xl:grid xl:grid-cols-12 gap-4 items-start xl:items-center relative ${
                    isInChair
                      ? isDark 
                        ? 'bg-gradient-to-r from-cyan-950/80 to-blue-950/60 border border-cyan-400/50 shadow-[0_12px_36px_rgba(6,182,212,0.25),inset_0_1px_1px_rgba(255,255,255,0.2)]' 
                        : 'bg-gradient-to-r from-cyan-50 to-blue-50/90 border border-cyan-300 shadow-[0_10px_30px_rgba(6,182,212,0.16)]'
                      : isDark ? 'pebble-card-dark' : 'pebble-card-light'
                  }`}
                >
                  {/* 1. Token Badge */}
                  <div className="xl:col-span-1 flex items-center gap-2">
                    <span className={`px-3 py-1.5 rounded-2xl font-mono-num font-black text-sm tracking-tight ${
                      isInChair
                        ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.45)]'
                        : isDark ? 'bg-white/5 text-white' : 'bg-slate-100 text-slate-800'
                    }`}>
                      #{item.tokenNumber}
                    </span>
                  </div>

                  {/* 2. Patient Info */}
                  <div className="xl:col-span-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPatientForDrawer(item)}
                      className={`text-left font-extrabold text-sm group flex items-center gap-1.5 transition-all cursor-pointer ${
                        isDark ? 'text-white hover:text-cyan-400' : 'text-slate-900 hover:text-cyan-600'
                      }`}
                      title="Click to view patient profile, longitudinal history, e-prescriptions & billing ledger"
                    >
                      <span className="group-hover:underline underline-offset-2">{item.patientName}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold group-hover:bg-cyan-500 group-hover:text-slate-950 transition-all">
                        History
                      </span>
                    </button>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-[11px] font-mono-num ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {item.phone}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          const waUrl = getPatientTokenWhatsAppLink(item)
                          window.open(waUrl, '_blank')
                        }}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 hover:text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded-lg border border-emerald-500/25 transition-all"
                        title="Open WhatsApp chat with patient"
                      >
                        <WhatsAppIcon className="w-2.5 h-2.5" />
                        <span>Ping</span>
                      </button>
                    </div>
                  </div>

                  {/* 3. Concern / Symptom */}
                  <div className="xl:col-span-2">
                    <div className={`font-semibold text-xs leading-snug ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                      {item.concernTitle}
                    </div>
                  </div>

                  {/* 4. Operatory & Slot */}
                  <div className="xl:col-span-2">
                    <div className="font-bold text-xs text-cyan-500">{item.chair}</div>
                    <div className={`text-[11px] flex items-center gap-1 mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      <Clock className="w-3 h-3 text-slate-400" />
                      {item.timeSlot}
                    </div>
                  </div>

                  {/* 5. Generous Status Area (Spacious & Distinct) */}
                  <div className="xl:col-span-2 flex xl:justify-center w-full xl:w-auto">
                    {isInChair && (
                      <span className="w-full xl:w-auto text-center inline-flex items-center justify-center gap-2 px-4 py-2 rounded-2xl text-[11px] font-black tracking-wide uppercase bg-cyan-500/20 text-cyan-400 border border-cyan-400/40 shadow-xs">
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                        In Consultation
                      </span>
                    )}
                    {isWaiting && (
                      <span className="w-full xl:w-auto text-center inline-flex items-center justify-center gap-2 px-4 py-2 rounded-2xl text-[11px] font-black tracking-wide uppercase bg-amber-500/20 text-amber-500 border border-amber-500/40">
                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                        Waiting in Lobby
                      </span>
                    )}
                    {isConfirmed && (
                      <span className="w-full xl:w-auto text-center inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl text-[11px] font-bold bg-blue-500/15 text-blue-500 border border-blue-400/25">
                        Scheduled
                      </span>
                    )}
                    {isCompleted && (
                      <span className="w-full xl:w-auto text-center inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl text-[11px] font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/25">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Consultation Done
                      </span>
                    )}
                  </div>

                  {/* 6. Generous Protected Action Buttons Area */}
                  <div className="xl:col-span-3 flex items-center xl:justify-end gap-2 w-full xl:w-auto pt-3 xl:pt-0 border-t xl:border-t-0 border-white/5">
                    {/* 1-Click WhatsApp Dispatch Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        const waUrl = getPatientTokenWhatsAppLink(item)
                        window.open(waUrl, '_blank')
                      }}
                      className={`p-2.5 rounded-2xl transition-all flex items-center justify-center shrink-0 border group ${
                        isDark 
                          ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border-emerald-500/30' 
                          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border-emerald-200'
                      }`}
                      title={`1-Click WhatsApp: Send Token #${item.tokenNumber} & Live Queue Link to ${item.patientName}`}
                    >
                      <WhatsAppIcon className="w-4 h-4 transition-transform group-hover:scale-110" />
                    </button>

                    {isConfirmed && (
                      <button
                        onClick={() => setPendingAction({ type: 'mark_arrived', appointment: item })}
                        className="flex-1 xl:flex-none px-4 py-2 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-500 font-extrabold text-xs transition-all border border-amber-500/30"
                      >
                        Mark Arrived
                      </button>
                    )}

                    {(isWaiting || isConfirmed) && (
                      <button
                        onClick={() => setPendingAction({ type: 'call_in_chair', appointment: item })}
                        className="flex-1 xl:flex-none px-4 py-2 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" /> Call Patient
                      </button>
                    )}

                    {isInChair && (
                      <button
                        onClick={() => setPendingAction({ type: 'finish_session', appointment: item })}
                        className="flex-1 xl:flex-none px-4 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Finish Session
                      </button>
                    )}

                    {(isCompleted || isInChair) && (
                      <button
                        onClick={() => setPendingAction({ type: 'revert_to_waiting', appointment: item })}
                        className={`p-2 rounded-2xl transition-all ${
                          isDark 
                            ? 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white' 
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                        title="Undo / Revert back to waiting"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}

                    {(isWaiting || isConfirmed) && (
                      <>
                        <button
                          onClick={() => {
                            setAppointmentToEdit(item)
                            setEditDate(item.date)
                            setEditTimeSlot(item.timeSlot)
                          }}
                          className={`p-2 rounded-2xl transition-all ${
                            isDark 
                              ? 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white' 
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900'
                          }`}
                          title="Edit Date/Time"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setPendingAction({ type: 'cancel_booking', appointment: item })}
                          className={`p-2 rounded-2xl transition-all ${
                            isDark 
                              ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300' 
                              : 'bg-rose-50 hover:bg-rose-100 text-rose-500 hover:text-rose-600'
                          }`}
                          title="Cancel Booking"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

      </div>

      {/* ─────────────────────────────────────────────────────────────
          FAIL-SAFE CONFIRMATION MODAL (NO ACCIDENTAL MISCLICKS)
      ────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {pendingAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-md p-6 rounded-[32px] ${isDark ? 'glass-panel-dark' : 'glass-panel-light'} border border-cyan-400/30 shadow-2xl`}
            >
              <div className="flex items-center gap-3 text-cyan-500 mb-3">
                <ShieldAlert className="w-6 h-6" />
                <h3 className={`text-base font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Please Confirm Action
                </h3>
              </div>

              {pendingAction.type === 'call_in_chair' && (
                <div className="space-y-2">
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Are you sure you want to call <strong className="text-cyan-500 font-bold">Token #{pendingAction.appointment.tokenNumber} ({pendingAction.appointment.patientName})</strong> into <strong className="text-cyan-500">{pendingAction.appointment.chair}</strong>?
                  </p>
                  <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    This will update the waiting room TV board and broadcast token #{pendingAction.appointment.tokenNumber}.
                  </p>
                </div>
              )}

              {pendingAction.type === 'finish_session' && (
                <div className="space-y-2">
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Finish treatment session for <strong className="text-emerald-500 font-bold">Token #{pendingAction.appointment.tokenNumber} ({pendingAction.appointment.patientName})</strong>?
                  </p>
                  <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    This will mark the consultation room ready for the next patient.
                  </p>
                </div>
              )}

              {pendingAction.type === 'mark_arrived' && (
                <div className="space-y-2">
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Confirm that <strong className="text-amber-500 font-bold">{pendingAction.appointment.patientName} (Token #{pendingAction.appointment.tokenNumber})</strong> has arrived in the clinic lobby?
                  </p>
                </div>
              )}

              {pendingAction.type === 'revert_to_waiting' && (
                <div className="space-y-2">
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Undo & revert <strong className="text-rose-500 font-bold">Token #{pendingAction.appointment.tokenNumber} ({pendingAction.appointment.patientName})</strong> back to the waiting lobby?
                  </p>
                  <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Use this to correct any accidental click.
                  </p>
                </div>
              )}

              {pendingAction.type === 'cancel_booking' && (
                <div className="space-y-2">
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Are you sure you want to cancel the appointment for <strong className="text-rose-500 font-bold">Token #{pendingAction.appointment.tokenNumber} ({pendingAction.appointment.patientName})</strong>?
                  </p>
                  <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    This action cannot be undone. The patient will no longer be in the queue.
                  </p>
                </div>
              )}

              <div className={`flex items-center justify-end gap-3 mt-6 pt-4 border-t ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                <button
                  type="button"
                  onClick={() => setPendingAction(null)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  Keep As Is
                </button>
                {pendingAction.type === 'call_in_chair' && (
                  <button
                    type="button"
                    onClick={() => {
                      const waUrl = getCallChairWhatsAppLink(pendingAction.appointment)
                      executePendingAction()
                      window.open(waUrl, '_blank')
                    }}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" /> Call & WhatsApp
                  </button>
                )}
                <button
                  type="button"
                  onClick={executePendingAction}
                  className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md transition-all"
                >
                  Confirm & Update
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Emergency Walk-In Modal */}
      {showWalkInModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className={`w-full max-w-md p-6 rounded-[32px] ${isDark ? 'glass-panel-dark' : 'glass-panel-light'}`}>
            <h2 className="text-lg font-bold">Register Walk-in Patient</h2>
            <p className="text-xs text-slate-400 mt-1">Assign an instant digital token into today's active queue.</p>

            <form onSubmit={handleAddWalkIn} className="space-y-4 mt-5">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Patient Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anand Kadam"
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-2xl text-xs outline-none ${
                    isDark 
                      ? 'bg-black/30 border border-white/10 text-white focus:border-cyan-400' 
                      : 'bg-white border border-slate-200 text-slate-900 focus:border-cyan-400'
                  }`}
                />
                              </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={walkInPhone}
                    onChange={(e) => setWalkInPhone(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-2xl text-xs outline-none ${
                      isDark 
                        ? 'bg-black/30 border border-white/10 text-white focus:border-cyan-400' 
                        : 'bg-white border border-slate-200 text-slate-900 focus:border-cyan-400'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Date
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowWalkInDatePickerModal(true)}
                      className={`w-full px-3.5 py-2.5 rounded-2xl text-xs outline-none text-left flex items-center justify-between ${
                        isDark 
                          ? 'bg-black/30 border border-white/10 text-white focus:border-cyan-400' 
                          : 'bg-white border border-slate-200 text-slate-900 focus:border-cyan-400'
                      }`}
                    >
                      {new Date(walkInDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </button>
                  </div>
                  <div>
                    <ThemedDropdown
                      label="Time Slot"
                      value={walkInTimeSlot}
                      onChange={(val) => setWalkInTimeSlot(val)}
                      options={[
                        { id: '', label: 'Now (Walk-in)' },
                        ...getAvailableTimeSlots(walkInDate, TODAY).map(t => ({ id: t, label: t }))
                      ]}
                      isDark={isDark}
                    />
                  </div>
                </div>

                <ThemedDropdown  label="Primary Concern"
                value={selectedConcernId}
                onChange={(val) => setSelectedConcernId(val)}
                options={clinic.concerns.map((c) => ({
                  id: c.id,
                  label: c.title,
                  badge: c.duration,
                  sublabel: `${c.chair} • ${clinic.leadDoctor.name}`,
                }))}
                isDark={isDark}
              />

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowWalkInModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md"
                >
                  Issue Token & Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

              {/* Themed Custom Glass Date Picker Modal for Walk In */}
        <ThemedDatePicker
          isOpen={showWalkInDatePickerModal}
          onClose={() => setShowWalkInDatePickerModal(false)}
          selectedDate={walkInDate}
          onSelectDate={(newDate) => {
            setWalkInDate(newDate)
            setShowWalkInDatePickerModal(false)
          }}
          isDark={isDark}
          title="Select Walk-in Date"
          subtitle="Choose a date for this walk-in appointment"
        />

        {/* Themed Custom Glass Date Picker Modal */}
      <ThemedDatePicker
        isOpen={showDatePickerModal}
        onClose={() => setShowDatePickerModal(false)}
        selectedDate={selectedDate}
        onSelectDate={(newDate) => {
          setSelectedDate(newDate)
          setShowDatePickerModal(false)
        }}
        isDark={isDark}
        title="Reception Date Navigation"
        subtitle="Select past archives or upcoming schedules"
      />

      {/* Edit Appointment Modal */}
      {appointmentToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className={`w-full max-w-md p-6 rounded-[32px] ${isDark ? 'glass-panel-dark' : 'glass-panel-light'}`}>
            <h2 className="text-lg font-bold">Edit Appointment</h2>
            <p className="text-xs text-slate-400 mt-1">
              Change slot or date for <strong className="text-cyan-400">Token #{appointmentToEdit.tokenNumber} ({appointmentToEdit.patientName})</strong>
            </p>

            <form onSubmit={(e) => {
              e.preventDefault()
              updateAppointmentDetails(appointmentToEdit.id, {
                date: editDate,
                timeSlot: editTimeSlot
              })
              setAppointmentToEdit(null)
            }} className="space-y-4 mt-5">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 pl-1">
                  Date
                </label>
                <button
                  type="button"
                  onClick={() => setShowEditDatePickerModal(true)}
                  className={`w-full px-4 py-3 rounded-2xl text-xs font-semibold flex items-center justify-between transition-all duration-200 outline-none text-left cursor-pointer ${
                    isDark
                      ? 'bg-black/40 border border-white/10 text-white hover:border-white/20'
                      : 'bg-white border border-slate-200 text-slate-900 shadow-xs hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-cyan-400" />
                    <span>{new Date(editDate + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-white/5 px-2 py-1 rounded-md">Change</div>
                </button>
              </div>

              <div>
                <ThemedDropdown
                  label="Time Slot"
                  value={editTimeSlot}
                  onChange={(val) => setEditTimeSlot(val)}
                  options={getAvailableTimeSlots(editDate, TODAY).map(slot => ({ id: slot, label: slot }))}
                  isDark={isDark}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setAppointmentToEdit(null)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Themed Custom Glass Date Picker Modal for Edit */}
      <ThemedDatePicker
        isOpen={showEditDatePickerModal}
        onClose={() => setShowEditDatePickerModal(false)}
        selectedDate={editDate}
        onSelectDate={(newDate) => {
          setEditDate(newDate)
          setShowEditDatePickerModal(false)
        }}
        isDark={isDark}
        title="Reschedule Date"
        subtitle="Select a new date for this appointment"
      />

      {/* Patient Profile & Longitudinal History Slide-over Drawer */}
      <AnimatePresence>
        {selectedPatientForDrawer && (
          <PatientProfileDrawer
            isOpen={!!selectedPatientForDrawer}
            onClose={() => setSelectedPatientForDrawer(null)}
            patient={selectedPatientForDrawer}
          />
        )}
      </AnimatePresence>

    </div>
  )
}
