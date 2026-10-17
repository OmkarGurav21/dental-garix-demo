import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, Calendar, Clock, Pill, FileText, CreditCard, 
  Plus, CheckCircle2, AlertCircle, User, Stethoscope, 
  Send, History, ChevronRight, Check, Trash2, Printer,
  Edit2, Sparkles, DollarSign, ArrowRight
} from 'lucide-react'
import { 
  useQueue, 
  PatientAppointment, 
  PrescriptionItem,
  InstallmentPlan,
  InstallmentMilestone,
  getFormattedDate
} from '../../context/QueueContext'
import { 
  WhatsAppIcon, 
  getPrescriptionWhatsAppLink, 
  getPaymentReminderWhatsAppLink,
  cleanPhoneNumber
} from '../../utils/whatsapp'
import { ThemedDatePicker } from '../common/ThemedDatePicker'
import { PrescriptionPdfModal } from './PrescriptionPdfModal'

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
  { name: 'Augmentin 625mg', dosage: '625mg', timing: '1-0-1 (After Food)', days: 5, category: 'Antibiotic' },
  { name: 'Amoxicillin 500mg', dosage: '500mg', timing: '1-0-1 (After Food)', days: 5, category: 'Antibiotic' },
  { name: 'Amoxicillin + Clavulanic Acid 625mg', dosage: '625mg', timing: '1-0-1 (After Food)', days: 5, category: 'Antibiotic' },
  { name: 'Azithromycin 500mg', dosage: '500mg', timing: '1-0-0 (Before Food)', days: 3, category: 'Antibiotic' },
  { name: 'Clindamycin 300mg', dosage: '300mg', timing: '1-0-1 (After Food)', days: 5, category: 'Antibiotic' },
  { name: 'Metrogyl 400mg (Metronidazole)', dosage: '400mg', timing: '1-0-1 (After Food)', days: 5, category: 'Antibacterial' },
  { name: 'Ibuprofen 400mg', dosage: '400mg', timing: '1-0-1 (After Food)', days: 3, category: 'Pain Relief' },
  { name: 'Paracetamol 650mg (Dolo 650)', dosage: '650mg', timing: '1-1-1 (SOS Pain)', days: 3, category: 'Analgesic' },
  { name: 'Ketorolac 10mg (Ketorol DT)', dosage: '10mg', timing: '1-0-1 (Severe Pain)', days: 2, category: 'Severe Pain' },
  { name: 'Aceclofenac + Paracetamol (Zerodol-P)', dosage: '1 Tab', timing: '1-0-1 (After Food)', days: 3, category: 'Pain & Swelling' },
  { name: 'Diclofenac Sodium 50mg', dosage: '50mg', timing: '1-0-1 (After Food)', days: 3, category: 'Anti-inflammatory' },
  { name: 'Tramadol 50mg + Paracetamol', dosage: '1 Tab', timing: '1-0-1 (SOS Post-Surg)', days: 2, category: 'Severe Pain' },
  { name: 'Chlorhexidine 0.2% Rinse (Hexidine)', dosage: '10ml', timing: 'Twice daily rinse', days: 7, category: 'Antiseptic Rinse' },
  { name: 'Betadine 2% Oral Gargle', dosage: '10ml', timing: 'Twice daily diluted', days: 5, category: 'Antiseptic Rinse' },
  { name: 'Pantoprazole 40mg (Pan 40)', dosage: '40mg', timing: '1-0-0 (Before Food)', days: 5, category: 'Antacid' },
  { name: 'Omeprazole 20mg (Omez)', dosage: '20mg', timing: '1-0-0 (Before Food)', days: 5, category: 'Antacid' },
  { name: 'Chymoral Forte (Trypsin)', dosage: '1 Tab', timing: '1-1-1 (Empty Stomach)', days: 5, category: 'Anti-edema' },
  { name: 'Kenacort 0.1% Oral Paste', dosage: 'Small dab', timing: 'Bedtime on ulcer', days: 4, category: 'Mouth Ulcer' },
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
    updateAppointmentBilling,
    updateInstallmentPlan,
    recordInstallmentPayment
  } = useQueue()

  const [activeTab, setActiveTab] = useState<'timeline' | 'prescription' | 'billing'>('timeline')
  
  // Past Visit Modal & Date Picker
  const [showAddPastModal, setShowAddPastModal] = useState(false)
  const [showPastDatePickerModal, setShowPastDatePickerModal] = useState(false)
  const [pastDate, setPastDate] = useState<string>(() => getFormattedDate(-30))
  const [pastProcedure, setPastProcedure] = useState(COMMON_DENTAL_PROCEDURES[1])
  const [pastChair, setPastChair] = useState('Operatory 1')
  const [pastNotes, setPastNotes] = useState('')
  const [pastBilled, setPastBilled] = useState<string>('3500')
  const [pastPaid, setPastPaid] = useState<string>('2000')

  // e-Prescription Input State (Typeable fields as requested)
  const [typeableDrugName, setTypeableDrugName] = useState('Augmentin 625mg')
  const [typeableDosage, setTypeableDosage] = useState('625mg')
  const [typeableTiming, setTypeableTiming] = useState('1-0-1 (After Food)')
  const [typeableDays, setTypeableDays] = useState<string>('5')
  const [rxMeds, setRxMeds] = useState<PrescriptionItem[]>([
    { name: 'Augmentin 625mg', dosage: '625mg', timing: '1-0-1 (After Food)', days: 5 },
    { name: 'Ketorolac 10mg', dosage: '10mg', timing: '1-0-1 (SOS Pain)', days: 2 }
  ])
  const [rxDoctorNotes, setRxDoctorNotes] = useState('Warm saline gargles 3 times daily. Avoid hard chewing on operative side.')
  const [isDrugDropdownOpen, setIsDrugDropdownOpen] = useState(false)

  // Autocomplete drug suggestions matching typed text
  const filteredDrugSuggestions = useMemo(() => {
    const q = typeableDrugName.toLowerCase().trim()
    if (!q) return DENTAL_DRUG_PRESETS.slice(0, 8)
    return DENTAL_DRUG_PRESETS.filter(d => 
      d.name.toLowerCase().includes(q) || 
      (d.category && d.category.toLowerCase().includes(q))
    )
  }, [typeableDrugName])
  
  // PDF Prescription Modal State
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false)
  const [selectedRxForPdf, setSelectedRxForPdf] = useState<{
    medicines: PrescriptionItem[]
    notes?: string
    date?: string
  } | null>(null)

  // Installment Management State
  const [showEditBillModal, setShowEditBillModal] = useState(false)
  const [selectedAptForBillEdit, setSelectedAptForBillEdit] = useState<PatientAppointment | null>(null)
  const [editTotalFee, setEditTotalFee] = useState<string>('12000')
  const [editPlanType, setEditPlanType] = useState<'full' | '2_split' | '3_split' | 'custom'>('3_split')
  const [customMilestones, setCustomMilestones] = useState<InstallmentMilestone[]>([])

  if (!isOpen || !patient) return null

  // Normalize phone number to match records reliably
  const normalizeDigits = (str: string) => str ? str.replace(/\D/g, '').slice(-10) : ''
  const patientTargetPhone = normalizeDigits(patient.phone)
  const patientTargetName = patient.patientName.toLowerCase().trim()

  // Find all appointments matching this patient
  const patientHistory = appointments.filter(a => {
    const aPhoneDigits = normalizeDigits(a.phone)
    if (patientTargetPhone && aPhoneDigits) {
      return aPhoneDigits === patientTargetPhone || a.patientName.toLowerCase().trim() === patientTargetName
    }
    return a.patientName.toLowerCase().trim() === patientTargetName
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  // Financial aggregates
  const totalBilled = patientHistory.reduce((sum, a) => sum + (a.billedAmount || 0), 0)
  const totalPaid = patientHistory.reduce((sum, a) => sum + (a.paidAmount || 0), 0)
  const balanceDue = Math.max(0, totalBilled - totalPaid)
  const paymentPercentage = totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 100

  // 1. Save Past Visit Record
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
      medicines: [
        { name: 'Amoxicillin 500mg', dosage: '500mg', timing: '1-0-1 (After Food)', days: 5 },
        { name: 'Ibuprofen 400mg', dosage: '400mg', timing: '1-0-1 (After Food)', days: 3 }
      ]
    })

    setShowAddPastModal(false)
    setPastNotes('')
  }

  // 2. Add Medicine to Draft with Animation
  const handleAddDrugToRx = () => {
    if (!typeableDrugName.trim()) return

    setRxMeds(prev => [
      ...prev,
      {
        name: typeableDrugName.trim(),
        dosage: typeableDosage.trim() || 'Standard',
        timing: typeableTiming.trim() || '1-0-1',
        days: Number(typeableDays) || 3
      }
    ])
  }

  // 3. Open Bill / Installment Setup Modal
  const handleOpenBillModal = (apt: PatientAppointment) => {
    setSelectedAptForBillEdit(apt)
    const currentBilled = apt.billedAmount || 12000
    setEditTotalFee(String(currentBilled))

    if (apt.installmentPlan) {
      setEditPlanType(apt.installmentPlan.planType)
      setCustomMilestones(apt.installmentPlan.milestones)
    } else {
      // Default to 3 installments
      setEditPlanType('3_split')
      const p1 = Math.round(currentBilled * 0.4)
      const p2 = Math.round(currentBilled * 0.3)
      const p3 = currentBilled - p1 - p2
      setCustomMilestones([
        { installmentNumber: 1, amount: p1, status: (apt.paidAmount || 0) >= p1 ? 'paid' : 'pending', dueDate: 'Initial Sitting' },
        { installmentNumber: 2, amount: p2, status: (apt.paidAmount || 0) >= (p1 + p2) ? 'paid' : 'pending', dueDate: 'Impression Stage' },
        { installmentNumber: 3, amount: p3, status: (apt.paidAmount || 0) >= currentBilled ? 'paid' : 'pending', dueDate: 'Final Delivery' }
      ])
    }
    setShowEditBillModal(true)
  }

  // 4. Save Installment Plan Configuration
  const handleSaveInstallmentPlan = () => {
    if (!selectedAptForBillEdit) return
    const total = Number(editTotalFee) || 0
    let milestones: InstallmentMilestone[] = []

    if (editPlanType === 'full') {
      milestones = [
        { installmentNumber: 1, amount: total, status: (selectedAptForBillEdit.paidAmount || 0) >= total ? 'paid' : 'pending', dueDate: 'Full Payment' }
      ]
    } else if (editPlanType === '2_split') {
      const half = Math.round(total / 2)
      milestones = [
        { installmentNumber: 1, amount: half, status: 'paid', dueDate: 'Stage 1 (Upfront 50%)' },
        { installmentNumber: 2, amount: total - half, status: 'pending', dueDate: 'Stage 2 (Post-Op 50%)' }
      ]
    } else if (editPlanType === '3_split') {
      const p1 = Math.round(total * 0.4)
      const p2 = Math.round(total * 0.3)
      const p3 = total - p1 - p2
      milestones = [
        { installmentNumber: 1, amount: p1, status: 'paid', dueDate: 'Stage 1 (Down Payment 40%)' },
        { installmentNumber: 2, amount: p2, status: 'pending', dueDate: 'Stage 2 (Core Preparation 30%)' },
        { installmentNumber: 3, amount: p3, status: 'pending', dueDate: 'Stage 3 (Final Crown Fit 30%)' }
      ]
    } else {
      milestones = customMilestones
    }

    updateInstallmentPlan(selectedAptForBillEdit.id, {
      totalAmount: total,
      planType: editPlanType,
      milestones
    })

    setShowEditBillModal(false)
  }

  return (
    <div className="fixed inset-0 z-[150] overflow-hidden bg-black/60 backdrop-blur-md flex justify-end">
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
            ? 'bg-slate-950/98 border-l border-white/10 text-white' 
            : 'bg-white/98 border-l border-slate-200 text-slate-900'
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
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Total Visits</span>
            <div className="text-xl font-extrabold font-mono-num mt-1 flex items-baseline gap-1">
              {patientHistory.length} <span className="text-xs font-normal text-slate-400">Visits</span>
            </div>
          </div>

          <div className={`p-3.5 rounded-2xl border ${
            isDark ? 'bg-white/[0.03] border-white/5' : 'bg-slate-50 border-slate-200/60'
          }`}>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Total Collected</span>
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
              <span>Add Past Visit</span>
            </button>
          )}
        </div>

        {/* ── 4. Main Scrollable Content Area ── */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* ════ TAB 1: VISIT HISTORY TIMELINE ════ */}
          {activeTab === 'timeline' && (
            <div className="space-y-6">
              {patientHistory.map((item) => {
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
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                              <Pill className="w-3 h-3 text-cyan-400" />
                              Medicines Prescribed:
                            </span>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedRxForPdf({
                                  medicines: item.prescription!.medicines,
                                  notes: item.prescription!.notes,
                                  date: item.date
                                })
                                setIsPdfModalOpen(true)
                              }}
                              className="text-[10px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1"
                            >
                              <Printer className="w-3 h-3" />
                              <span>View / Print PDF</span>
                            </button>
                          </div>
                          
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

                      {/* Billing & Installments Pill */}
                      {item.billedAmount !== undefined && (
                        <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                          <button
                            type="button"
                            onClick={() => handleOpenBillModal(item)}
                            className="text-slate-400 hover:text-cyan-400 font-bold flex items-center gap-1 transition-all"
                          >
                            <Edit2 className="w-3 h-3 text-cyan-400" />
                            <span>Edit Bill & Installments</span>
                          </button>
                          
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
              {/* Typeable Rx Generator Box */}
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

                {/* 1. Typeable Medicine Name Input with Dropdown Suggestions */}
                <div className="mb-3 relative">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Medicine / Drug Name (Type in box)
                    </label>
                    <span className="text-[10px] text-cyan-400 font-medium">
                      Live suggestions enabled
                    </span>
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      value={typeableDrugName}
                      onChange={(e) => {
                        setTypeableDrugName(e.target.value)
                        setIsDrugDropdownOpen(true)
                      }}
                      onFocus={() => setIsDrugDropdownOpen(true)}
                      onBlur={() => {
                        setTimeout(() => setIsDrugDropdownOpen(false), 200)
                      }}
                      placeholder="Type medicine name (e.g. Augmentin, Amox, Ibuprofen, Dolo, Ketorol)..."
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none font-medium transition-all ${
                        isDark 
                          ? 'bg-black/40 border border-white/10 text-white focus:border-cyan-400 focus:bg-black/60 shadow-inner' 
                          : 'bg-white border border-slate-200 text-slate-900 focus:border-cyan-400 shadow-xs'
                      }`}
                    />

                    {typeableDrugName && (
                      <button
                        type="button"
                        onClick={() => {
                          setTypeableDrugName('')
                          setIsDrugDropdownOpen(true)
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Autocomplete Dropdown Menu */}
                  <AnimatePresence>
                    {isDrugDropdownOpen && filteredDrugSuggestions.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className={`absolute left-0 right-0 top-full mt-1.5 z-50 rounded-2xl border shadow-2xl overflow-hidden max-h-56 overflow-y-auto backdrop-blur-2xl ${
                          isDark 
                            ? 'bg-[#0E1626]/98 border-white/15 text-white shadow-[0_20px_50px_rgba(0,0,0,0.8)]' 
                            : 'bg-white/98 border-slate-200 text-slate-900 shadow-[0_20px_45px_rgba(15,23,42,0.18)]'
                        }`}
                      >
                        <div className="p-1.5 space-y-0.5">
                          <div className="px-2.5 py-1 text-[9px] uppercase tracking-wider font-extrabold text-slate-400">
                            Suggested Dental Formulations ({filteredDrugSuggestions.length})
                          </div>

                          {filteredDrugSuggestions.map((item) => (
                            <div
                              key={item.name}
                              onMouseDown={(e) => {
                                e.preventDefault()
                                setTypeableDrugName(item.name)
                                setTypeableDosage(item.dosage)
                                setTypeableTiming(item.timing)
                                setTypeableDays(String(item.days))
                                setIsDrugDropdownOpen(false)
                              }}
                              className={`p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-between text-xs group ${
                                isDark 
                                  ? 'hover:bg-cyan-500/15 hover:text-cyan-400' 
                                  : 'hover:bg-cyan-50 hover:text-cyan-700'
                              }`}
                            >
                              <div>
                                <div className="font-bold flex items-center gap-2">
                                  <span>{item.name}</span>
                                  {item.category && (
                                    <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold uppercase ${
                                      isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'
                                    }`}>
                                      {item.category}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                                  <Clock className="w-2.5 h-2.5" />
                                  <span>{item.timing} • {item.days} Days Course</span>
                                </div>
                              </div>

                              <span className="text-[10px] text-cyan-400 font-bold opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity">
                                Select ↵
                              </span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Quick Preset Autocomplete Chips */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {DENTAL_DRUG_PRESETS.slice(0, 5).map(p => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => {
                          setTypeableDrugName(p.name)
                          setTypeableDosage(p.dosage)
                          setTypeableTiming(p.timing)
                          setTypeableDays(String(p.days))
                        }}
                        className={`text-[10px] px-2 py-0.5 rounded-md border transition-all ${
                          typeableDrugName === p.name
                            ? 'bg-cyan-500/20 text-cyan-400 border-cyan-400/40'
                            : isDark ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-600'
                        }`}
                      >
                        + {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Typeable Dosage, Schedule & Days in responsive grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Dosage / Strength
                    </label>
                    <input
                      type="text"
                      value={typeableDosage}
                      onChange={(e) => setTypeableDosage(e.target.value)}
                      placeholder="e.g. 500mg, 10ml, 650mg"
                      className={`w-full px-3 py-2 rounded-xl text-xs outline-none ${
                        isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Schedule / Timing
                    </label>
                    <input
                      type="text"
                      value={typeableTiming}
                      onChange={(e) => setTypeableTiming(e.target.value)}
                      placeholder="e.g. 1-0-1 (After Food)"
                      className={`w-full px-3 py-2 rounded-xl text-xs outline-none ${
                        isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Course Duration (Days)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={typeableDays}
                        onChange={(e) => setTypeableDays(e.target.value)}
                        className={`w-16 px-3 py-2 rounded-xl text-xs outline-none font-mono-num ${
                          isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                        }`}
                      />
                      <div className="flex items-center gap-1 flex-1">
                        {['3', '5', '7'].map(d => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setTypeableDays(d)}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                              typeableDays === d 
                                ? 'bg-cyan-500 text-slate-950 shadow-xs' 
                                : isDark ? 'bg-white/5 text-slate-400 hover:text-white' : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {d}d
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. "+ Add Medicine" Animated Button */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleAddDrugToRx}
                  className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-[0_4px_15px_rgba(6,182,212,0.35)] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Medicine to Prescription</span>
                </motion.button>
              </div>

              {/* 4. Active Draft List (Enters with Framer Motion Animation) */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Medicines in Prescription ({rxMeds.length})
                </h4>

                {rxMeds.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 border border-dashed rounded-2xl border-white/10">
                    No medications added yet. Type medication above to add.
                  </div>
                ) : (
                  <div className="space-y-2">
                    <AnimatePresence>
                      {rxMeds.map((med, idx) => (
                        <motion.div 
                          key={`${med.name}-${idx}`}
                          initial={{ opacity: 0, y: -12, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.94 }}
                          transition={{ type: 'spring', damping: 22, stiffness: 350 }}
                          className={`p-3.5 rounded-xl border flex items-center justify-between ${
                            isDark ? 'bg-white/[0.02] border-white/10' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-xs flex items-center gap-2">
                              <span className="w-5 h-5 rounded-md bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px] font-mono-num font-bold">
                                {idx + 1}
                              </span>
                              <span>{med.name}</span>
                              <span className="text-[10px] text-slate-400 font-mono-num">({med.dosage})</span>
                            </div>
                            <div className="text-[11px] text-slate-400 mt-1 pl-7">
                              {med.timing} • <strong className="text-cyan-400">{med.days} Days Course</strong>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setRxMeds(prev => prev.filter((_, i) => i !== idx))}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                            title="Remove drug"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* Doctor's Advice Box */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Doctor's Clinical Advice & Diet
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

              {/* Actions: Save, Print PDF & Send WhatsApp */}
              <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (rxMeds.length === 0) {
                      alert('Please add at least one medication to the prescription before saving.')
                      return
                    }

                    // 1. Save to appointment record & history
                    addPrescriptionToAppointment(patient.id, {
                      medicines: rxMeds,
                      notes: rxDoctorNotes.trim() || undefined
                    })

                    // 2. Prepare WhatsApp with Direct 1-Click PDF Link
                    const url = getPrescriptionWhatsAppLink({
                      patientName: patient.patientName,
                      phone: patient.phone,
                      medicines: rxMeds,
                      notes: rxDoctorNotes
                    })
                    window.open(url, '_blank')

                    // 3. Open Clean Printable PDF Modal for instant review or printing
                    setSelectedRxForPdf({
                      medicines: rxMeds,
                      notes: rxDoctorNotes,
                      date: new Date().toISOString().split('T')[0]
                    })
                    setIsPdfModalOpen(true)
                  }}
                  className="w-full sm:flex-[2] py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(6,182,212,0.35)] transition-all cursor-pointer"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Save & Send e-Rx to Patient (PDF + WhatsApp)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (rxMeds.length === 0) {
                      alert('Please add at least one medication first.')
                      return
                    }
                    addPrescriptionToAppointment(patient.id, {
                      medicines: rxMeds,
                      notes: rxDoctorNotes.trim() || undefined
                    })
                    setSelectedRxForPdf({
                      medicines: rxMeds,
                      notes: rxDoctorNotes,
                      date: new Date().toISOString().split('T')[0]
                    })
                    setIsPdfModalOpen(true)
                  }}
                  className={`w-full sm:flex-1 py-3.5 rounded-2xl border font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isDark ? 'bg-white/5 hover:bg-white/10 text-slate-200 border-white/10' : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                  }`}
                >
                  <Printer className="w-4 h-4 text-cyan-400" />
                  <span>Print PDF Only</span>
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
                      <span className="text-[11px] text-slate-400">Send WhatsApp reminder with clinic UPI</span>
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
                      className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 font-bold text-xs flex items-center gap-1.5 transition-all"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                      <span>Send Payment Reminder</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Ledger Breakdown per Visit with Installment Setup */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                  Procedure Ledger & Installment Plans
                </h4>

                <div className="space-y-4">
                  {patientHistory.map((item) => {
                    const itemBilled = item.billedAmount || 0
                    const itemPaid = item.paidAmount || 0
                    const itemDue = Math.max(0, itemBilled - itemPaid)
                    const hasPlan = item.installmentPlan && item.installmentPlan.milestones.length > 0

                    return (
                      <div 
                        key={item.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-bold text-xs">{item.concernTitle}</div>
                            <div className="text-[11px] text-slate-400 font-mono-num mt-0.5">
                              {item.date} • {item.chair}
                            </div>
                          </div>

                          <div className="text-right font-mono-num">
                            <div className="font-bold text-xs">₹{itemBilled.toLocaleString('en-IN')}</div>
                            <div className={`text-[11px] ${itemDue > 0 ? 'text-amber-400 font-semibold' : 'text-emerald-400 font-semibold'}`}>
                              {itemDue > 0 ? `Due: ₹${itemDue.toLocaleString('en-IN')}` : 'Paid in Full'}
                            </div>
                          </div>
                        </div>

                        {/* Installment Milestone Schedule */}
                        {hasPlan && (
                          <div className="mt-3 pt-3 border-t border-white/5 space-y-2">
                            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                              Installment Plan Milestones ({item.installmentPlan!.milestones.length} Stages):
                            </span>
                            
                            <div className="space-y-1.5">
                              {item.installmentPlan!.milestones.map((m) => (
                                <div 
                                  key={m.installmentNumber}
                                  className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-mono-num ${
                                    m.status === 'paid'
                                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                      : 'bg-white/[0.02] border-white/5 text-slate-300'
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                      m.status === 'paid' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                                    }`}>
                                      {m.status === 'paid' ? '✓' : m.installmentNumber}
                                    </span>
                                    <div>
                                      <span className="font-bold font-sans">Installment #{m.installmentNumber}</span>
                                      <span className="text-[10px] text-slate-400 font-sans block">{m.dueDate}</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <strong>₹{m.amount.toLocaleString('en-IN')}</strong>
                                    {m.status === 'paid' ? (
                                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                        Paid
                                      </span>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => recordInstallmentPayment(item.id, m.installmentNumber)}
                                        className="px-2.5 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-[10px] transition-all shadow-xs"
                                      >
                                        Mark Paid
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Setup / Edit Plan Action */}
                        <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => handleOpenBillModal(item)}
                            className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>{hasPlan ? 'Modify Installment Plan & Bill' : '+ Setup Installment Plan & Bill'}</span>
                          </button>

                          {itemDue > 0 && !hasPlan && (
                            <button
                              type="button"
                              onClick={() => {
                                const addAmt = Math.min(itemDue, 1000)
                                updateAppointmentBilling(item.id, itemBilled, itemPaid + addAmt)
                              }}
                              className="text-xs font-bold text-emerald-400 hover:underline"
                            >
                              + Quick Record ₹1,000 Paid
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* ── 5. Add Past Visit Modal (Uses ThemedDatePicker) ── */}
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
                      <button
                        type="button"
                        onClick={() => setShowPastDatePickerModal(true)}
                        className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none text-left flex items-center justify-between ${
                          isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                        }`}
                      >
                        <span className="font-mono-num">{pastDate}</span>
                        <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                      </button>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Operatory
                      </label>
                      <select
                        value={pastChair}
                        onChange={(e) => setPastChair(e.target.value)}
                        className={`w-full px-3 py-2.5 rounded-xl text-xs outline-none ${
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
                      className={`w-full px-3 py-2.5 rounded-xl text-xs outline-none ${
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
                        className={`w-full px-3 py-2.5 rounded-xl text-xs outline-none font-mono-num ${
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
                        className={`w-full px-3 py-2.5 rounded-xl text-xs outline-none font-mono-num ${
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

        {/* ── 6. Themed Date Picker for Past Visit (No white popup!) ── */}
        <ThemedDatePicker
          isOpen={showPastDatePickerModal}
          onClose={() => setShowPastDatePickerModal(false)}
          selectedDate={pastDate}
          onSelectDate={(newDate) => {
            setPastDate(newDate)
            setShowPastDatePickerModal(false)
          }}
          isDark={isDark}
          title="Select Past Visit Date"
          subtitle="Choose the historical date for this visit"
        />

        {/* ── 7. PDF Letterhead Prescription Modal ── */}
        {selectedRxForPdf && (
          <PrescriptionPdfModal
            isOpen={isPdfModalOpen}
            onClose={() => setIsPdfModalOpen(false)}
            patient={patient}
            medicines={selectedRxForPdf.medicines}
            notes={selectedRxForPdf.notes}
            date={selectedRxForPdf.date}
          />
        )}

        {/* ── 8. Edit Bill & Setup Installment Plan Modal ── */}
        <AnimatePresence>
          {showEditBillModal && selectedAptForBillEdit && (
            <div className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl relative ${
                  isDark ? 'bg-slate-950 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-extrabold">Setup Treatment Bill & Plan</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Configure fees & installments for {selectedAptForBillEdit.concernTitle}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowEditBillModal(false)}
                    className="p-2 rounded-xl text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Total Treatment Fee (₹)
                    </label>
                    <input
                      type="number"
                      value={editTotalFee}
                      onChange={(e) => setEditTotalFee(e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold font-mono-num outline-none ${
                        isDark ? 'bg-black/40 border border-white/10 text-white' : 'bg-white border border-slate-200'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                      Installment Structure
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'full', label: '1x Full', desc: '100% upfront' },
                        { id: '2_split', label: '2 Splits', desc: '50% / 50%' },
                        { id: '3_split', label: '3 Splits', desc: '40% / 30% / 30%' }
                      ].map(p => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setEditPlanType(p.id as any)}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            editPlanType === p.id 
                              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-400' 
                              : isDark ? 'bg-white/5 border-white/5 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-700'
                          }`}
                        >
                          <strong className="block text-xs">{p.label}</strong>
                          <span className="text-[10px] opacity-75">{p.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Calculated Preview */}
                  <div className={`p-3.5 rounded-2xl border text-xs space-y-1.5 font-mono-num ${
                    isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-sans">
                      Scheduled Milestones Preview:
                    </span>
                    {editPlanType === 'full' && (
                      <div className="flex justify-between">
                        <span>Milestone 1 (Full):</span>
                        <strong>₹{Number(editTotalFee).toLocaleString('en-IN')}</strong>
                      </div>
                    )}
                    {editPlanType === '2_split' && (
                      <>
                        <div className="flex justify-between">
                          <span>Stage 1 (50% Upfront):</span>
                          <strong>₹{Math.round(Number(editTotalFee) / 2).toLocaleString('en-IN')}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Stage 2 (50% Post-Op):</span>
                          <strong>₹{(Number(editTotalFee) - Math.round(Number(editTotalFee) / 2)).toLocaleString('en-IN')}</strong>
                        </div>
                      </>
                    )}
                    {editPlanType === '3_split' && (
                      <>
                        <div className="flex justify-between">
                          <span>Stage 1 (40% Down):</span>
                          <strong>₹{Math.round(Number(editTotalFee) * 0.4).toLocaleString('en-IN')}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Stage 2 (30% Prep):</span>
                          <strong>₹{Math.round(Number(editTotalFee) * 0.3).toLocaleString('en-IN')}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Stage 3 (30% Delivery):</span>
                          <strong>₹{(Number(editTotalFee) - Math.round(Number(editTotalFee) * 0.4) - Math.round(Number(editTotalFee) * 0.3)).toLocaleString('en-IN')}</strong>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowEditBillModal(false)}
                      className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveInstallmentPlan}
                      className="px-5 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md"
                    >
                      Save Plan & Schedule
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  )
}
