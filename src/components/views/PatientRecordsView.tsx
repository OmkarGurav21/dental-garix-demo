import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, Calendar, Filter, Users, Stethoscope, 
  CreditCard, Pill, FileText, ChevronRight, Plus, 
  Clock, CheckCircle2, AlertCircle, ArrowUpRight, History, X
} from 'lucide-react'
import { useQueue, PatientAppointment, getFormattedDate } from '../../context/QueueContext'
import { ThemedDatePicker } from '../common/ThemedDatePicker'
import { PatientProfileDrawer } from './PatientProfileDrawer'

export const PatientRecordsView: React.FC = () => {
  const { 
    clinic, 
    isDark, 
    appointments, 
    addHistoricalRecord 
  } = useQueue()

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedChair, setSelectedChair] = useState<string>('all')
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'due' | 'paid'>('all')
  const [dateFilterMode, setDateFilterMode] = useState<'all' | 'today' | 'yesterday' | 'custom'>('all')
  const [customFilterDate, setCustomFilterDate] = useState<string>(getFormattedDate(0))
  const [showDatePicker, setShowDatePicker] = useState(false)

  // Drawer & Historical Entry Modal State
  const [selectedPatientForDrawer, setSelectedPatientForDrawer] = useState<PatientAppointment | null>(null)
  const [showAddPastModal, setShowAddPastModal] = useState(false)
  const [showNewDatePickerModal, setShowNewDatePickerModal] = useState(false)
  const [newDate, setNewDate] = useState<string>(getFormattedDate(-15))
  const [newPatientName, setNewPatientName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newProcedure, setNewProcedure] = useState('Root Canal Treatment')
  const [newChair, setNewChair] = useState('Operatory 1')
  const [newNotes, setNewNotes] = useState('')
  const [newBilled, setNewBilled] = useState('4500')
  const [newPaid, setNewPaid] = useState('2500')

  const todayStr = getFormattedDate(0)
  const yesterdayStr = getFormattedDate(-1)

  // Filtered appointments
  const filteredAppointments = useMemo(() => {
    return appointments.filter(apt => {
      // 1. Search Query
      const q = searchTerm.toLowerCase().trim()
      const matchesSearch = !q || 
        apt.patientName.toLowerCase().includes(q) ||
        apt.phone.replace(/\D/g, '').includes(q) ||
        apt.concernTitle.toLowerCase().includes(q) ||
        (apt.notes && apt.notes.toLowerCase().includes(q))

      // 2. Chair Filter
      const matchesChair = selectedChair === 'all' || apt.chair.includes(selectedChair)

      // 3. Date Filter
      let matchesDate = true
      if (dateFilterMode === 'today') {
        matchesDate = apt.date === todayStr
      } else if (dateFilterMode === 'yesterday') {
        matchesDate = apt.date === yesterdayStr
      } else if (dateFilterMode === 'custom') {
        matchesDate = apt.date === customFilterDate
      }

      // 4. Payment Filter
      const billed = apt.billedAmount || 0
      const paid = apt.paidAmount || 0
      const balance = Math.max(0, billed - paid)
      let matchesPayment = true
      if (paymentFilter === 'due') {
        matchesPayment = balance > 0
      } else if (paymentFilter === 'paid') {
        matchesPayment = billed > 0 && balance === 0
      }

      return matchesSearch && matchesChair && matchesDate && matchesPayment
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [appointments, searchTerm, selectedChair, dateFilterMode, customFilterDate, paymentFilter, todayStr, yesterdayStr])

  // Group filtered records date-wise
  const groupedByDate = useMemo(() => {
    const groups: { [date: string]: PatientAppointment[] } = {}
    filteredAppointments.forEach(apt => {
      if (!groups[apt.date]) groups[apt.date] = []
      groups[apt.date].push(apt)
    })
    return groups
  }, [filteredAppointments])

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => new Date(b).getTime() - new Date(a).getTime())

  // Overall Metrics
  const totalVisitsCount = appointments.length
  const uniquePatientsCount = new Set(appointments.map(a => a.phone.replace(/\D/g, '') || a.patientName.toLowerCase())).size
  const totalLifetimeBilled = appointments.reduce((sum, a) => sum + (a.billedAmount || 0), 0)
  const totalLifetimeCollected = appointments.reduce((sum, a) => sum + (a.paidAmount || 0), 0)
  const totalPendingDue = Math.max(0, totalLifetimeBilled - totalLifetimeCollected)

  const handleSaveHistoricalRecord = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPatientName.trim()) return

    addHistoricalRecord({
      patientName: newPatientName.trim(),
      phone: newPhone.trim() || '+91 98000 00000',
      date: newDate,
      concernTitle: newProcedure,
      chair: newChair,
      notes: newNotes.trim() || undefined,
      billedAmount: Number(newBilled) || 0,
      paidAmount: Number(newPaid) || 0,
      medicines: [
        { name: 'Amoxicillin 500mg', dosage: '500mg', timing: '1-0-1 (After Food)', days: 5 },
        { name: 'Ibuprofen 400mg', dosage: '400mg', timing: '1-0-1 (SOS Pain)', days: 3 }
      ]
    })

    setShowAddPastModal(false)
    setNewPatientName('')
    setNewPhone('')
    setNewNotes('')
  }

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-8 max-w-[1440px] mx-auto">
      
      {/* Background Mesh Glows */}
      <div className="fixed top-24 right-12 w-[550px] h-[450px] rounded-full glow-cyan opacity-25 blur-3xl pointer-events-none" />
      <div className="fixed bottom-12 left-10 w-[450px] h-[400px] rounded-full glow-magenta opacity-20 blur-3xl pointer-events-none" />

      {/* ── 1. Page Header & Actions ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Clinical Records Hub</span>
            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-extrabold border ${
              isDark ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' : 'bg-cyan-100 text-cyan-700 border-cyan-200'
            }`}>
              Longitudinal Archive
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            Patient Treatment History & Records
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Chronological date-wise consultation ledger, digital e-prescriptions & accounts
          </p>
        </div>

        <button
          onClick={() => setShowAddPastModal(true)}
          className="px-4 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-[0_8px_20px_rgba(6,182,212,0.35)] transition-all self-start md:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Historical Patient Record</span>
        </button>
      </div>

      {/* ── 2. Top Metric Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className={`p-5 rounded-[28px] border transition-all ${
          isDark ? 'glass-panel-dark' : 'glass-panel-light'
        }`}>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Consultations</span>
            <History className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="font-mono-num text-3xl font-extrabold text-cyan-400">
            {totalVisitsCount} <span className="text-sm font-normal text-slate-400">Visits</span>
          </div>
        </div>

        <div className={`p-5 rounded-[28px] border transition-all ${
          isDark ? 'glass-panel-dark' : 'glass-panel-light'
        }`}>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Unique Patients</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <div className="font-mono-num text-3xl font-extrabold text-purple-400">
            {uniquePatientsCount} <span className="text-sm font-normal text-slate-400">Patients</span>
          </div>
        </div>

        <div className={`p-5 rounded-[28px] border transition-all ${
          isDark ? 'glass-panel-dark' : 'glass-panel-light'
        }`}>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Collected</span>
            <CreditCard className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-mono-num text-3xl font-extrabold text-emerald-400">
            ₹{totalLifetimeCollected.toLocaleString('en-IN')}
          </div>
        </div>

        <div className={`p-5 rounded-[28px] border transition-all ${
          isDark ? 'glass-panel-dark' : 'glass-panel-light'
        }`}>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Dues</span>
            <AlertCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="font-mono-num text-3xl font-extrabold text-amber-400">
            ₹{totalPendingDue.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* ── 3. Search Bar & Date / Status Filters ── */}
      <div className={`p-5 rounded-[30px] border mb-8 space-y-4 ${
        isDark ? 'bg-white/[0.02] border-white/10' : 'bg-white border-slate-200'
      }`}>
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Main Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by patient name, phone (+91), procedure, or diagnosis notes..."
              className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs outline-none transition-all ${
                isDark 
                  ? 'bg-black/30 border border-white/10 text-white focus:border-cyan-400' 
                  : 'bg-slate-50 border border-slate-200 text-slate-900 focus:border-cyan-400'
              }`}
            />
          </div>

          {/* Quick Date Range Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {[
              { id: 'all', label: 'All Dates' },
              { id: 'today', label: 'Today' },
              { id: 'yesterday', label: 'Yesterday' },
              { id: 'custom', label: dateFilterMode === 'custom' ? customFilterDate : 'Pick Date' }
            ].map(df => (
              <button
                key={df.id}
                type="button"
                onClick={() => {
                  if (df.id === 'custom') {
                    setShowDatePicker(true)
                  } else {
                    setDateFilterMode(df.id as any)
                  }
                }}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  dateFilterMode === df.id 
                    ? 'bg-cyan-500 text-slate-950 shadow-xs' 
                    : isDark ? 'bg-white/5 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {df.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Filters: Chair & Payment Status */}
        <div className="flex flex-wrap items-center gap-4 text-xs pt-1 border-t border-white/5">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold text-slate-400">Chair:</span>
            {['all', 'Operatory 1', 'Operatory 2', 'Operatory 3'].map(ch => (
              <button
                key={ch}
                onClick={() => setSelectedChair(ch)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                  selectedChair === ch
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-400/40'
                    : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {ch === 'all' ? 'All' : ch.replace('Operatory ', 'Op ')}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-[10px] uppercase font-bold text-slate-400">Payment:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'due', label: 'Pending Due' },
              { id: 'paid', label: 'Cleared' }
            ].map(pf => (
              <button
                key={pf.id}
                onClick={() => setPaymentFilter(pf.id as any)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                  paymentFilter === pf.id
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pf.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── 4. Date-wise Grouped Record Stream ── */}
      <div className="space-y-8">
        {sortedDates.length === 0 ? (
          <div className={`p-16 text-center rounded-[32px] border ${
            isDark ? 'bg-white/[0.02] border-white/10' : 'bg-slate-50 border-slate-200'
          }`}>
            <History className="w-8 h-8 text-slate-500 mx-auto mb-3" />
            <h3 className="font-bold text-sm">No historical records match your search criteria.</h3>
            <p className="text-xs text-slate-400 mt-1">Try resetting filters or use "+ Add Historical Patient Record" above.</p>
          </div>
        ) : (
          sortedDates.map(dateKey => {
            const recordsOnDate = groupedByDate[dateKey]
            const isToday = dateKey === todayStr
            const isYesterday = dateKey === yesterdayStr

            return (
              <div key={dateKey} className="space-y-3">
                {/* Date Header Pill */}
                <div className="flex items-center gap-3">
                  <div className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 border ${
                    isToday
                      ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                      : isDark ? 'bg-white/5 text-slate-300 border-white/10' : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}>
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {new Date(dateKey + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                    {isToday && <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-cyan-400 text-slate-950 font-black">TODAY</span>}
                    {isYesterday && <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-slate-400 text-slate-950 font-black">YESTERDAY</span>}
                  </div>
                  <span className="text-xs text-slate-500 font-mono-num">{recordsOnDate.length} Consultations</span>
                  <div className="flex-1 h-px bg-white/5" />
                </div>

                {/* Patient Cards on This Date */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recordsOnDate.map(apt => {
                    const billed = apt.billedAmount || 0
                    const paid = apt.paidAmount || 0
                    const due = Math.max(0, billed - paid)

                    return (
                      <div
                        key={apt.id}
                        className={`p-5 rounded-[26px] border transition-all flex flex-col justify-between ${
                          isDark ? 'pebble-card-dark' : 'pebble-card-light'
                        }`}
                      >
                        <div>
                          {/* Top Row: Patient Name & Status */}
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <button
                                type="button"
                                onClick={() => setSelectedPatientForDrawer(apt)}
                                className={`text-left font-extrabold text-sm group flex items-center gap-1.5 ${
                                  isDark ? 'text-white hover:text-cyan-400' : 'text-slate-900 hover:text-cyan-600'
                                }`}
                              >
                                <span className="group-hover:underline">{apt.patientName}</span>
                                <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                              </button>
                              <div className="text-[11px] font-mono-num text-slate-400 mt-0.5">{apt.phone}</div>
                            </div>

                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                              apt.status === 'in_chair' 
                                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                                : apt.status === 'completed'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            }`}>
                              {apt.status.replace('_', ' ')}
                            </span>
                          </div>

                          {/* Procedure & Chair */}
                          <div className="mt-3 pt-3 border-t border-white/5">
                            <strong className="text-xs text-slate-200 block">{apt.concernTitle}</strong>
                            <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                              <Stethoscope className="w-3 h-3 text-cyan-400" />
                              <span>{apt.chair}</span>
                              <span>•</span>
                              <span>{apt.timeSlot}</span>
                            </div>
                          </div>

                          {/* Clinical Notes Snippet */}
                          {apt.notes && (
                            <p className="mt-2 text-[11px] text-slate-400 line-clamp-2 leading-relaxed italic">
                              "{apt.notes}"
                            </p>
                          )}

                          {/* Prescribed Meds Badges */}
                          {apt.prescription && apt.prescription.medicines.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1">
                              {apt.prescription.medicines.map((m, mIdx) => (
                                <span
                                  key={mIdx}
                                  className={`text-[10px] px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                                    isDark ? 'bg-white/5 border-white/10 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
                                  }`}
                                >
                                  <Pill className="w-2.5 h-2.5 text-cyan-400" />
                                  <span>{m.name}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Bottom Row: Financial Pill & Profile Trigger */}
                        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                          <div className="text-xs font-mono-num">
                            <span className="text-[10px] uppercase font-bold text-slate-400 block font-sans">Account</span>
                            <span className="font-bold text-slate-200">₹{billed.toLocaleString('en-IN')}</span>
                            {due > 0 && <span className="text-amber-400 text-[11px] ml-1.5 font-semibold">(Due: ₹{due})</span>}
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedPatientForDrawer(apt)}
                            className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 border border-cyan-500/30 text-xs font-bold transition-all flex items-center gap-1"
                          >
                            <span>Profile & e-Rx</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* ── 5. Themed Date Picker for Custom Filter ── */}
      <ThemedDatePicker
        isOpen={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        selectedDate={customFilterDate}
        onSelectDate={(newDate) => {
          setCustomFilterDate(newDate)
          setDateFilterMode('custom')
          setShowDatePicker(false)
        }}
        isDark={isDark}
        title="Filter Records by Date"
        subtitle="Select a day to view clinical archive"
      />

      {/* ── 6. Add Historical Record Modal ── */}
      <AnimatePresence>
        {showAddPastModal && (
          <div className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-lg p-6 rounded-3xl border shadow-2xl relative ${
                isDark ? 'bg-slate-950 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-extrabold">Log Historical Patient Visit</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Backdate past treatments, prescriptions & bills</p>
                </div>
                <button
                  onClick={() => setShowAddPastModal(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveHistoricalRecord} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Patient Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={newPatientName}
                      onChange={(e) => setNewPatientName(e.target.value)}
                      placeholder="e.g. Anand Kadam"
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none ${
                        isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      WhatsApp Phone
                    </label>
                    <input
                      type="tel"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="e.g. +91 98220 12345"
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none ${
                        isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Visit Date
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowNewDatePickerModal(true)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none text-left flex items-center justify-between ${
                        isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                      }`}
                    >
                      <span className="font-mono-num">{newDate}</span>
                      <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                    </button>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Operatory
                    </label>
                    <select
                      value={newChair}
                      onChange={(e) => setNewChair(e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none ${
                        isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                      }`}
                    >
                      <option value="Operatory 1">Operatory 1</option>
                      <option value="Operatory 2 (Aesthetic)">Operatory 2 (Aesthetic)</option>
                      <option value="Operatory 3 (Surgical)">Operatory 3 (Surgical)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Procedure / Treatment Done
                  </label>
                  <input
                    type="text"
                    required
                    value={newProcedure}
                    onChange={(e) => setNewProcedure(e.target.value)}
                    placeholder="e.g. Root Canal Treatment or Zirconia Crown"
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none ${
                      isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Clinical Notes & Findings
                  </label>
                  <textarea
                    rows={2}
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="e.g. Deep cavity treated. Temporary seal placed. Healed well."
                    className={`w-full p-3 rounded-xl text-xs outline-none ${
                      isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Billed Amount (₹)
                    </label>
                    <input
                      type="number"
                      value={newBilled}
                      onChange={(e) => setNewBilled(e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none font-mono-num ${
                        isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Amount Paid (₹)
                    </label>
                    <input
                      type="number"
                      value={newPaid}
                      onChange={(e) => setNewPaid(e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none font-mono-num ${
                        isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                      }`}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddPastModal(false)}
                    className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md"
                  >
                    Save to Archive
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Themed Date Picker for Adding Record */}
      <ThemedDatePicker
        isOpen={showNewDatePickerModal}
        onClose={() => setShowNewDatePickerModal(false)}
        selectedDate={newDate}
        onSelectDate={(dt) => {
          setNewDate(dt)
          setShowNewDatePickerModal(false)
        }}
        isDark={isDark}
        title="Select Historical Date"
        subtitle="Choose past date for this consultation"
      />

      {/* ── 7. Slide-over Patient Profile Drawer ── */}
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
