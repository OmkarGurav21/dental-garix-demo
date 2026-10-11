import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, Calendar, Clock, Pill, FileText, CreditCard, 
  Plus, CheckCircle2, AlertCircle, User, Stethoscope, 
  Send, History, ChevronRight, Check, Trash2
} from 'lucide-react'
import { 
  useQueue, 
  PatientAppointment, 
  PrescriptionItem 
} from '../../context/QueueContext'
import { 
  WhatsAppIcon, 
  getPrescriptionWhatsAppLink, 
  getPaymentReminderWhatsAppLink,
  cleanPhoneNumber
} from '../../utils/whatsapp'

interface PatientProfileDrawerProps {
  isOpen: boolean
  onClose: () => void
  patient: PatientAppointment | null
}

const COMMON_DENTAL_PROCEDURES = [
  'Routine Checkup & Consultation',
  'Root Canal Treatment (Sitting 1)',
  'RCT Obturation & Crown Prep',
  'Ultrasonic Scaling & Polishing',
  'Composite Tooth-Colored Filling',
  'Surgical Tooth Extraction',
  'Monolithic Zirconia Crown Delivery',
  'Orthodontic Alignment Checkup',
  'Deep Periodontal Curettage'
]

const DENTAL_DRUG_PRESETS = [
  { name: 'Amoxicillin 500mg', dosage: '500mg', defaultTiming: '1-0-1 (After Food)', defaultDays: 5 },
  { name: 'Augmentin 625mg', dosage: '625mg', defaultTiming: '1-0-1 (After Food)', defaultDays: 5 },
  { name: 'Ibuprofen 400mg', dosage: '400mg', defaultTiming: '1-0-1 (After Food)', defaultDays: 3 },
  { name: 'Paracetamol 650mg', dosage: '650mg', defaultTiming: '1-1-1 (SOS Fever/Pain)', defaultDays: 3 },
  { name: 'Ketorolac 10mg', dosage: '10mg', defaultTiming: '1-0-1 (Severe Pain)', defaultDays: 2 },
  { name: 'Metrogyl 400mg', dosage: '400mg', defaultTiming: '1-0-1 (After Food)', defaultDays: 5 },
  { name: 'Chlorhexidine 0.2% Rinse', dosage: '10ml', defaultTiming: 'Twice daily rinse', defaultDays: 7 },
  { name: 'Pantoprazole 40mg', dosage: '40mg', defaultTiming: '1-0-0 (Before Food)', defaultDays: 5 },
]

export const PatientProfileDrawer: React.FC<PatientProfileDrawerProps> = ({
  isOpen,
  onClose,
  patient
}) => {
  const { 
    isDark, 
    appointments, 
    addHistoricalRecord, 
    addPrescriptionToAppointment,
    updateAppointmentBilling 
  } = useQueue()

  const [activeTab, setActiveTab] = useState<'timeline' | 'prescription' | 'billing'>('timeline')
  const [showAddPastModal, setShowAddPastModal] = useState(false)

  // Add Past Visit State
  const [pastDate, setPastDate] = useState(() => {
    const d = new Date()
    d.setMonth(d.getMonth() - 1)
    return d.toISOString().split('T')[0]
  })
  const [pastProcedure, setPastProcedure] = useState(COMMON_DENTAL_PROCEDURES[1])
  const [pastChair, setPastChair] = useState('Operatory 1')
  const [pastNotes, setPastNotes] = useState('')
  const [pastBilled, setPastBilled] = useState<string>('3500')
  const [pastPaid, setPastPaid] = useState<string>('2000')
  const [pastMedicines, setPastMedicines] = useState<PrescriptionItem[]>([
    { name: 'Amoxicillin 500mg', dosage: '500mg', timing: '1-0-1 (After Food)', days: 5 },
    { name: 'Ibuprofen 400mg', dosage: '400mg', timing: '1-0-1 (After Food)', days: 3 }
  ])

  // e-Prescription Draft State
  const [rxMeds, setRxMeds] = useState<PrescriptionItem[]>([
    { name: 'Augmentin 625mg', dosage: '625mg', timing: '1-0-1 (After Food)', days: 5 },
    { name: 'Ketorolac 10mg', dosage: '10mg', timing: '1-0-1 (After Food)', days: 3 }
  ])
  const [rxDoctorNotes, setRxDoctorNotes] = useState('Warm saline gargles 3 times daily. Avoid hard chewing on operative side.')
  const [selectedPreset, setSelectedPreset] = useState(DENTAL_DRUG_PRESETS[0].name)
  const [selectedTiming, setSelectedTiming] = useState('1-0-1 (After Food)')
  const [selectedDays, setSelectedDays] = useState(5)

  // Record Installment Payment State
  const [recordPaymentAmount, setRecordPaymentAmount] = useState<string>('1000')
  const [selectedAptForPayment, setSelectedAptForPayment] = useState<string>('')

  if (!isOpen || !patient) return null

  // Find all appointments matching this patient's phone or exact name
  const patientHistory = appointments.filter(a => {
    if (patient.phone && patient.phone !== 'Walk-in Desk') {
      return a.phone === patient.phone || a.patientName.toLowerCase() === patient.patientName.toLowerCase()
    }
    return a.patientName.toLowerCase() === patient.patientName.toLowerCase()
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  // Financial aggregates
  const totalBilled = patientHistory.reduce((sum, a) => sum + (a.billedAmount || 0), 0)
  const totalPaid = patientHistory.reduce((sum, a) => sum + (a.paidAmount || 0), 0)
  const balanceDue = Math.max(0, totalBilled - totalPaid)
  const paymentPercentage = totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 100

  // Handle saving new past record
  const handleSavePastRecord = (e: React.FormEvent) => {
    e.preventDefault()
    addHistoricalRecord({
      patientName: patient.patientName,
      phone: patient.phone,
      date: pastDate,
      concernTitle: pastProcedure,
      chair: pastChair,
      notes: pastNotes.trim() || undefined,
      billedAmount: Number(pastBilled) || 0,
      paidAmount: Number(pastPaid) || 0,
      medicines: pastMedicines.length > 0 ? pastMedicines : undefined
    })

    setShowAddPastModal(false)
    setPastNotes('')
  }

  // Handle adding drug to active Rx draft
  const handleAddDrugToRx = () => {
    const preset = DENTAL_DRUG_PRESETS.find(p => p.name === selectedPreset) || DENTAL_DRUG_PRESETS[0]
    setRxMeds(prev => [
      ...prev,
      {
        name: preset.name,
        dosage: preset.dosage,
        timing: selectedTiming,
        days: selectedDays
      }
    ])
  }

  // Handle attaching draft Rx to current appointment
  const handleSaveRxToAppointment = () => {
    addPrescriptionToAppointment(patient.id, {
      medicines: rxMeds,
      notes: rxDoctorNotes.trim() || undefined
    })
    alert('e-Prescription successfully saved to appointment record!')
  }

  // Handle Recording Installment
  const handleRecordInstallment = (aptId: string) => {
    const apt = patientHistory.find(a => a.id === aptId)
    if (!apt) return
    const currentPaid = apt.paidAmount || 0
    const addAmt = Number(recordPaymentAmount) || 0
    updateAppointmentBilling(aptId, apt.billedAmount || 0, currentPaid + addAmt)
    setSelectedAptForPayment('')
    setRecordPaymentAmount('')
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-md flex justify-end">
      {/* Background Click to Dismiss */}
      <div className="flex-1" onClick={onClose} />

      {/* Slide-over Container */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        className={`w-full max-w-2xl h-full flex flex-col shadow-2xl relative z-10 overflow-hidden ${
          isDark 
            ? 'bg-slate-950/95 border-l border-white/10 text-white' 
            : 'bg-white/95 border-l border-slate-200 text-slate-900'
        }`}
      >
        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* ── 1. Top Header Profile Banner ── */}
        <div className={`p-6 border-b shrink-0 flex items-center justify-between ${
          isDark ? 'border-white/10 bg-white/[0.02]' : 'border-slate-100 bg-slate-50/50'
        }`}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-extrabold text-xl shadow-[0_8px_20px_rgba(6,182,212,0.3)]">
              {patient.patientName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight">{patient.patientName}</h2>
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                  patientHistory.length > 1 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                    : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                }`}>
                  {patientHistory.length > 1 ? 'Returning Patient' : 'First Visit'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                <span className="font-mono-num">{patient.phone}</span>
                <span>•</span>
                <span>{patientHistory.length} Recorded Visits</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const cleanPhone = cleanPhoneNumber(patient.phone)
                window.open(`https://wa.me/${cleanPhone}`, '_blank')
              }}
              className="p-2.5 rounded-2xl bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30 transition-all flex items-center gap-1.5 text-xs font-bold"
              title="Open WhatsApp chat"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>
            <button
              onClick={onClose}
              className={`p-2.5 rounded-2xl transition-all ${
                isDark ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── 2. Glance Financial & Visit Metric Cards ── */}
        <div className="p-6 pb-2 grid grid-cols-3 gap-3 shrink-0">
          <div className={`p-3.5 rounded-2xl border ${
            isDark ? 'bg-white/[0.03] border-white/5' : 'bg-slate-50 border-slate-200/60'
          }`}>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Total History</span>
            <div className="text-xl font-extrabold font-mono-num mt-1 flex items-baseline gap-1">
              {patientHistory.length} <span className="text-xs font-normal text-slate-400">Visits</span>
            </div>
          </div>

          <div className={`p-3.5 rounded-2xl border ${
            isDark ? 'bg-white/[0.03] border-white/5' : 'bg-slate-50 border-slate-200/60'
          }`}>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Billed / Paid</span>
            <div className="text-xl font-extrabold font-mono-num mt-1 text-emerald-400">
              ₹{totalPaid.toLocaleString('en-IN')}
            </div>
          </div>

          <div className={`p-3.5 rounded-2xl border ${
            balanceDue > 0 
              ? 'bg-amber-500/10 border-amber-500/30' 
              : isDark ? 'bg-white/[0.03] border-white/5' : 'bg-slate-50 border-slate-200/60'
          }`}>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Balance Due</span>
            <div className={`text-xl font-extrabold font-mono-num mt-1 ${
              balanceDue > 0 ? 'text-amber-400' : 'text-emerald-400'
            }`}>
              ₹{balanceDue.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* ── 3. Tab Navigation ── */}
        <div className="px-6 pt-3 shrink-0 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-1">
            {[
              { id: 'timeline', label: 'Visit History', icon: History },
              { id: 'prescription', label: 'Digital Rx (e-Rx)', icon: Pill },
              { id: 'billing', label: 'Ledger & Installments', icon: CreditCard },
            ].map(tab => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`relative px-4 py-2.5 text-xs font-bold transition-all flex items-center gap-2 ${
                    isActive 
                      ? 'text-cyan-400' 
                      : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeTabUnderline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.8)]"
                    />
                  )}
                </button>
              )
            })}
          </div>

          {activeTab === 'timeline' && (
            <button
              onClick={() => setShowAddPastModal(true)}
              className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/40 text-[11px] font-bold flex items-center gap-1 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Past Visit</span>
            </button>
          )}
        </div>

        {/* ── 4. Main Scrollable Content Area ── */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* ════ TAB 1: VISIT HISTORY TIMELINE ════ */}
          {activeTab === 'timeline' && (
            <div className="space-y-6">
              {patientHistory.map((item, idx) => {
                const isCurrentActive = item.id === patient.id
                return (
                  <div key={item.id} className="relative pl-6 before:absolute before:left-2 before:top-3 before:bottom-0 before:w-0.5 before:bg-white/10 last:before:hidden">
                    {/* Timeline Node Dot */}
                    <div className={`absolute left-0 top-2.5 w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center ${
                      isCurrentActive 
                        ? 'bg-cyan-500 border-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.6)]' 
                        : isDark ? 'bg-slate-900 border-slate-600' : 'bg-white border-slate-300'
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${isCurrentActive ? 'bg-slate-950' : 'bg-slate-400'}`} />
                    </div>

                    {/* Timeline Visit Card */}
                    <div className={`p-4 rounded-2xl border transition-all ${
                      isCurrentActive 
                        ? isDark 
                          ? 'bg-cyan-950/20 border-cyan-500/40 shadow-xs' 
                          : 'bg-cyan-50/50 border-cyan-200 shadow-xs'
                        : isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200'
                    }`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num font-bold text-xs text-cyan-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(item.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </span>
                          <span className="text-slate-400 text-xs">•</span>
                          <span className="text-xs text-slate-400">{item.timeSlot}</span>
                        </div>

                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          item.status === 'in_chair' 
                            ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                            : item.status === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}>
                          {item.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="font-extrabold text-sm mt-2">{item.concernTitle}</div>
                      <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                        <Stethoscope className="w-3 h-3 text-slate-400" />
                        <span>{item.chair} • Dr. Alex Morgan</span>
                      </div>

                      {/* Clinical Notes */}
                      {item.notes && (
                        <div className={`mt-3 p-3 rounded-xl text-xs leading-relaxed border ${
                          isDark ? 'bg-black/30 border-white/5 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
                        }`}>
                          <strong className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                            Clinical Notes & Observations:
                          </strong>
                          {item.notes}
                        </div>
                      )}

                      {/* Attached Prescriptions */}
                      {item.prescription && item.prescription.medicines.length > 0 && (
                        <div className="mt-3">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5 flex items-center gap-1">
                            <Pill className="w-3 h-3 text-cyan-400" />
                            Medicines Prescribed:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {item.prescription.medicines.map((m, mIdx) => (
                              <span 
                                key={mIdx}
                                className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium ${
                                  isDark 
                                    ? 'bg-white/5 border-white/10 text-slate-200' 
                                    : 'bg-white border-slate-200 text-slate-800'
                                }`}
                              >
                                <strong>{m.name}</strong> ({m.timing} × {m.days}d)
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Billing Pill */}
                      {item.billedAmount !== undefined && (
                        <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                          <span className="text-slate-400">Treatment Fee:</span>
                          <div className="flex items-center gap-2 font-mono-num font-bold">
                            <span>Billed: ₹{item.billedAmount}</span>
                            <span className="text-emerald-400">Paid: ₹{item.paidAmount || 0}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* ════ TAB 2: DIGITAL PRESCRIPTIONS (e-Rx) ════ */}
          {activeTab === 'prescription' && (
            <div className="space-y-6">
              {/* Rx Generator Box */}
              <div className={`p-5 rounded-2xl border ${
                isDark ? 'bg-white/[0.03] border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Pill className="w-4 h-4 text-cyan-400" />
                    <h3 className="font-extrabold text-sm">Issue Dental e-Prescription</h3>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono-num">Dr. Alex Morgan (BDS, MDS)</span>
                </div>

                {/* Preset Drug Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Dental Medicine
                    </label>
                    <select
                      value={selectedPreset}
                      onChange={(e) => setSelectedPreset(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl text-xs outline-none ${
                        isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200 text-slate-900'
                      }`}
                    >
                      {DENTAL_DRUG_PRESETS.map(d => (
                        <option key={d.name} value={d.name} className="bg-slate-900 text-white">
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Days
                    </label>
                    <div className="flex items-center gap-1">
                      {[3, 5, 7].map(d => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setSelectedDays(d)}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            selectedDays === d 
                              ? 'bg-cyan-500 text-slate-950' 
                              : isDark ? 'bg-white/5 text-slate-400' : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {d}d
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Timing Selector */}
                <div className="mb-4">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Dosage Schedule
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      '1-0-1 (After Food)',
                      '1-1-1 (After Food)',
                      '1-0-0 (Morning)',
                      '0-0-1 (Bedtime)',
                      '1-0-1 (SOS Pain)'
                    ].map(timing => (
                      <button
                        key={timing}
                        type="button"
                        onClick={() => setSelectedTiming(timing)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                          selectedTiming === timing 
                            ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-400/50' 
                            : isDark ? 'bg-white/5 text-slate-400 border border-transparent' : 'bg-slate-100 text-slate-600 border border-transparent'
                        }`}
                      >
                        {timing}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddDrugToRx}
                  className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Medicine to Prescription</span>
                </button>
              </div>

              {/* Active Draft List */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Medicines in Current Prescription ({rxMeds.length})
                </h4>

                {rxMeds.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 border border-dashed rounded-2xl border-white/10">
                    No medications added yet. Choose from presets above.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {rxMeds.map((med, idx) => (
                      <div 
                        key={idx}
                        className={`p-3 rounded-xl border flex items-center justify-between ${
                          isDark ? 'bg-white/[0.02] border-white/10' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-xs">{idx + 1}. {med.name}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {med.timing} • {med.days} Days Course
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setRxMeds(prev => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Doctor's Advice Box */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Doctor's Clinical Advice / Instructions
                </label>
                <textarea
                  rows={2}
                  value={rxDoctorNotes}
                  onChange={(e) => setRxDoctorNotes(e.target.value)}
                  className={`w-full p-3 rounded-xl text-xs outline-none ${
                    isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200 text-slate-900'
                  }`}
                  placeholder="e.g. Warm saline gargles. Complete full antibiotics course."
                />
              </div>

              {/* Actions: Save & Send WhatsApp */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSaveRxToAppointment}
                  className={`flex-1 py-3 rounded-2xl font-bold text-xs border transition-all ${
                    isDark 
                      ? 'bg-white/10 hover:bg-white/15 text-white border-white/10' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                  }`}
                >
                  Save to Patient Record
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const url = getPrescriptionWhatsAppLink({
                      patientName: patient.patientName,
                      phone: patient.phone,
                      medicines: rxMeds,
                      notes: rxDoctorNotes
                    })
                    window.open(url, '_blank')
                  }}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(16,185,129,0.3)] transition-all"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Send via WhatsApp</span>
                </button>
              </div>
            </div>
          )}

          {/* ════ TAB 3: BILLING & INSTALLMENTS ════ */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              {/* Payment Progress Bar */}
              <div className={`p-5 rounded-2xl border ${
                isDark ? 'bg-white/[0.03] border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Installment Recovery</span>
                  <span className="font-mono-num font-extrabold text-cyan-400">{paymentPercentage}% Paid</span>
                </div>

                <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, paymentPercentage)}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4 text-xs font-mono-num">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Lifetime Billed</span>
                    <strong className="text-base">₹{totalBilled.toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Collected</span>
                    <strong className="text-base text-emerald-400">₹{totalPaid.toLocaleString('en-IN')}</strong>
                  </div>
                </div>

                {balanceDue > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                    <div className="text-xs">
                      <span className="text-amber-400 font-bold block">Pending Due: ₹{balanceDue}</span>
                      <span className="text-[11px] text-slate-400">Send reminder with clinic UPI</span>
                    </div>

                    <button
                      onClick={() => {
                        const url = getPaymentReminderWhatsAppLink({
                          patientName: patient.patientName,
                          phone: patient.phone,
                          totalBilled,
                          totalPaid,
                          balanceDue,
                          procedureTitle: patient.concernTitle
                        })
                        window.open(url, '_blank')
                      }}
                      className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 font-bold text-xs flex items-center gap-1.5 transition-all"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                      <span>Send Reminder</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Ledger Table per Visit */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                  Procedure Ledger Breakdown
                </h4>

                <div className="space-y-3">
                  {patientHistory.map((item) => {
                    const itemBilled = item.billedAmount || 0
                    const itemPaid = item.paidAmount || 0
                    const itemDue = Math.max(0, itemBilled - itemPaid)
                    const isSelected = selectedAptForPayment === item.id

                    return (
                      <div 
                        key={item.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-bold text-xs">{item.concernTitle}</div>
                            <div className="text-[11px] text-slate-400 font-mono-num mt-0.5">
                              {item.date} • {item.chair}
                            </div>
                          </div>

                          <div className="text-right font-mono-num">
                            <div className="font-bold text-xs">₹{itemBilled}</div>
                            <div className={`text-[11px] ${itemDue > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                              {itemDue > 0 ? `Due: ₹${itemDue}` : 'Paid in full'}
                            </div>
                          </div>
                        </div>

                        {/* Record Payment Option */}
                        {itemDue > 0 && (
                          <div className="mt-3 pt-3 border-t border-white/5">
                            {isSelected ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  value={recordPaymentAmount}
                                  onChange={(e) => setRecordPaymentAmount(e.target.value)}
                                  className={`w-32 px-3 py-1.5 rounded-xl text-xs outline-none font-mono-num ${
                                    isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                                  }`}
                                  placeholder="Amount (₹)"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRecordInstallment(item.id)}
                                  className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                                >
                                  Record
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setSelectedAptForPayment('')}
                                  className="px-2 py-1.5 text-xs text-slate-400 hover:text-white"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedAptForPayment(item.id)
                                  setRecordPaymentAmount(String(itemDue))
                                }}
                                className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1"
                              >
                                <span>+ Record Installment / Payment</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* ── 5. Add Past Visit Modal ── */}
        <AnimatePresence>
          {showAddPastModal && (
            <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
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
                    <h3 className="text-base font-extrabold">Add Historical Patient Record</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Backdate past appointments, treatments & bills</p>
                  </div>
                  <button
                    onClick={() => setShowAddPastModal(false)}
                    className="p-2 rounded-xl text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSavePastRecord} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Visit Date
                      </label>
                      <input
                        type="date"
                        required
                        value={pastDate}
                        onChange={(e) => setPastDate(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl text-xs outline-none ${
                          isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Operatory
                      </label>
                      <select
                        value={pastChair}
                        onChange={(e) => setPastChair(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl text-xs outline-none ${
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
                    <select
                      value={pastProcedure}
                      onChange={(e) => setPastProcedure(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl text-xs outline-none ${
                        isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                      }`}
                    >
                      {COMMON_DENTAL_PROCEDURES.map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Clinical Notes & Findings
                    </label>
                    <textarea
                      rows={2}
                      value={pastNotes}
                      onChange={(e) => setPastNotes(e.target.value)}
                      placeholder="e.g. Deep cavity treated with RCT sitting 1. Temporary Cavit seal placed."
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
                        value={pastBilled}
                        onChange={(e) => setPastBilled(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl text-xs outline-none font-mono-num ${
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
                        value={pastPaid}
                        onChange={(e) => setPastPaid(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl text-xs outline-none font-mono-num ${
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
                      Save Historical Record
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  )
}
