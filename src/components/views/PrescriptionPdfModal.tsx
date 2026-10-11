import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Printer, Download, Share2, X, CheckCircle2, ShieldCheck } from 'lucide-react'
import { PatientAppointment, PrescriptionItem } from '../../context/QueueContext'
import { WhatsAppIcon, getPrescriptionWhatsAppLink } from '../../utils/whatsapp'

interface PrescriptionPdfModalProps {
  isOpen: boolean
  onClose: () => void
  patient: PatientAppointment
  medicines: PrescriptionItem[]
  notes?: string
  doctorName?: string
  date?: string
}

export const PrescriptionPdfModal: React.FC<PrescriptionPdfModalProps> = ({
  isOpen,
  onClose,
  patient,
  medicines,
  notes,
  doctorName = 'Dr. Alex Morgan',
  date
}) => {
  if (!isOpen) return null

  const displayDate = date || new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })

  const handlePrint = () => {
    window.print()
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md overflow-y-auto">
        
        {/* Printable & Interactive Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-2xl bg-white text-slate-900 rounded-[32px] shadow-2xl overflow-hidden flex flex-col my-auto border border-slate-200"
        >
          {/* ── Action Toolbar (Hidden during Print) ── */}
          <div className="print:hidden p-4 sm:px-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-200">
                Official Digital Dental Prescription (e-Rx)
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                title="Print or Save as PDF"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save PDF</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const waUrl = getPrescriptionWhatsAppLink({
                    patientName: patient.patientName,
                    phone: patient.phone,
                    medicines,
                    notes,
                    doctorName
                  })
                  window.open(waUrl, '_blank')
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 font-bold text-xs flex items-center gap-1.5 transition-all"
                title="Send digital prescription text to patient via WhatsApp"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ── Prescription Letterhead Paper Area (Printable) ── */}
          <div id="printable-rx" className="p-8 sm:p-10 bg-white text-slate-900 font-sans print:p-0">
            
            {/* Header: Clinic Branding */}
            <div className="flex items-start justify-between border-b-2 border-cyan-500 pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-cyan-600 text-white flex items-center justify-center font-black text-sm">
                    🦷
                  </div>
                  <h1 className="text-xl font-black tracking-tight text-slate-900 uppercase">
                    Apex Dental Studio
                  </h1>
                </div>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  Advanced Operatory, Micro-Endodontics & Aesthetic Dentistry
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Suite 402, High-Street Medical Enclave, MG Road • Reg No: MH-DEN-2024-884
                </p>
              </div>

              <div className="text-right">
                <div className="font-extrabold text-sm text-slate-900">{doctorName}</div>
                <div className="text-[11px] font-semibold text-cyan-700">B.D.S., M.D.S. (Prosthodontics)</div>
                <div className="text-[10px] text-slate-500 mt-0.5 font-mono">D.C.I. Reg: #48921-A</div>
                <div className="text-[11px] font-bold text-slate-600 mt-1">Direct: +91 98220 14589</div>
              </div>
            </div>

            {/* Patient Meta Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-b border-slate-200 text-xs bg-slate-50/80 -mx-8 sm:-mx-10 px-8 sm:px-10">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Patient Name</span>
                <strong className="text-slate-900 text-sm">{patient.patientName}</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Phone Number</span>
                <span className="font-mono text-slate-700 font-semibold">{patient.phone}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Prescription Date</span>
                <span className="font-semibold text-slate-700">{displayDate}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Procedure</span>
                <span className="font-bold text-cyan-700">{patient.concernTitle}</span>
              </div>
            </div>

            {/* Rx Symbol & Medication Table */}
            <div className="py-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="font-serif italic font-black text-2xl text-cyan-600 leading-none">℞</span>
                <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
                  Medication Instructions
                </span>
              </div>

              {medicines.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-2xl border-slate-200">
                  No oral medications prescribed for this visit.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider bg-slate-50">
                        <th className="py-2.5 px-3 w-8">#</th>
                        <th className="py-2.5 px-3">Medicine & Strength</th>
                        <th className="py-2.5 px-3">Dosage Schedule</th>
                        <th className="py-2.5 px-3 text-center">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {medicines.map((m, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="py-3 px-3 font-mono font-bold text-slate-400">{idx + 1}</td>
                          <td className="py-3 px-3">
                            <strong className="text-slate-900 block text-xs">{m.name}</strong>
                            <span className="text-[11px] text-slate-500">Form: Oral Capsule/Tablet • {m.dosage}</span>
                          </td>
                          <td className="py-3 px-3 font-semibold text-slate-700">
                            {m.timing}
                          </td>
                          <td className="py-3 px-3 text-center font-bold font-mono text-cyan-700">
                            {m.days} Days
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Clinical Advice / Instructions Box */}
            {notes && (
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs mb-6">
                <strong className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 block mb-1">
                  ⚠️ Special Clinical Instructions & Diet:
                </strong>
                <p className="text-amber-900 leading-relaxed font-medium">
                  {notes}
                </p>
              </div>
            )}

            {/* Footer: Signatures & Authenticity Stamp */}
            <div className="pt-8 border-t border-slate-200 mt-6 flex items-end justify-between">
              <div className="text-[10px] text-slate-400 space-y-1">
                <div className="flex items-center gap-1 text-emerald-600 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Apex Dental System Digitally Verified E-Prescription</span>
                </div>
                <div>Please take medicines as prescribed. Do not self-discontinue antibiotic courses.</div>
                <div>Emergency Clinic Hotline: +91 98220 14589 • https://dental.garix.in</div>
              </div>

              <div className="text-right">
                <div className="inline-block text-center border-t border-slate-900 pt-1 min-w-[140px]">
                  <div className="font-serif italic font-bold text-sm text-slate-900">Alex Morgan</div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Treating Dental Surgeon
                  </div>
                </div>
              </div>
            </div>

          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  )
}
