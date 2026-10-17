import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Printer, Download, X, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { PatientAppointment, PrescriptionItem, useQueue } from '../../context/QueueContext'
import { WhatsAppIcon, getPrescriptionWhatsAppLink, CLINIC_WHATSAPP_NUMBER } from '../../utils/whatsapp'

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
  doctorName,
  date
}) => {
  const { clinic } = useQueue()

  if (!isOpen) return null

  const resolvedDoctorName = doctorName || clinic.leadDoctor.name || 'Dr. Alex Morgan'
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
      <div className="fixed inset-0 z-[160] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
        
        {/* Printable & Interactive Container */}
        <motion.div
          id="printable-rx-container"
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 14 }}
          transition={{ type: 'spring', damping: 25, stiffness: 320 }}
          className="w-full max-w-2xl bg-white text-slate-900 rounded-[28px] shadow-2xl overflow-hidden flex flex-col my-auto border border-slate-200"
        >
          {/* ── Action Toolbar (Hidden on Print Paper) ── */}
          <div className="print:hidden p-3.5 sm:px-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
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
                className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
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
                    doctorName: resolvedDoctorName
                  })
                  window.open(waUrl, '_blank')
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                title="Send digital prescription text to patient via WhatsApp"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all ml-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ── Prescription Letterhead Paper Area (Printable Sheet) ── */}
          <div id="printable-rx" className="p-6 sm:p-8 bg-white text-slate-900 font-sans">
            
            {/* Header: Clinic Branding */}
            <div className="flex items-start justify-between border-b-2 border-cyan-600 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-cyan-600 text-white flex items-center justify-center font-black text-sm">
                    🦷
                  </div>
                  <div>
                    <h1 className="text-lg font-black tracking-tight text-slate-900 uppercase leading-none">
                      {clinic.name}
                    </h1>
                    <p className="text-[11px] text-slate-500 font-medium mt-1">
                      {clinic.tagline}
                    </p>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  {clinic.location} • Reg No: MH-DEN-2024-884
                </p>
              </div>

              <div className="text-right">
                <div className="font-extrabold text-sm text-slate-900">{resolvedDoctorName}</div>
                <div className="text-[11px] font-semibold text-cyan-700">{clinic.leadDoctor.qualification || 'B.D.S., M.D.S. (Prosthodontics)'}</div>
                <div className="text-[10px] text-slate-500 mt-0.5 font-mono">D.C.I. Reg: #48921-A</div>
                <div className="text-[10px] font-bold text-slate-600 mt-0.5">Emergency Line: +91 83296 50472</div>
              </div>
            </div>

            {/* Patient Meta Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-b border-slate-200 text-xs bg-slate-50 px-3 rounded-xl mt-3">
              <div>
                <span className="text-[9.5px] uppercase font-bold text-slate-400 block tracking-wider">Patient Name</span>
                <strong className="text-slate-900 text-xs">{patient.patientName}</strong>
              </div>
              <div>
                <span className="text-[9.5px] uppercase font-bold text-slate-400 block tracking-wider">Contact / UHID</span>
                <span className="font-mono text-slate-700 text-xs font-semibold">{patient.phone}</span>
              </div>
              <div>
                <span className="text-[9.5px] uppercase font-bold text-slate-400 block tracking-wider">Date</span>
                <span className="font-semibold text-slate-700 text-xs">{displayDate}</span>
              </div>
              <div>
                <span className="text-[9.5px] uppercase font-bold text-slate-400 block tracking-wider">Clinical Procedure</span>
                <span className="font-bold text-cyan-700 text-xs">{patient.concernTitle}</span>
              </div>
            </div>

            {/* Rx Symbol & Medication Table */}
            <div className="py-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="font-serif italic font-black text-2xl text-cyan-600 leading-none">℞</span>
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-500">
                  Prescribed Medications & Dosage Schedule
                </span>
              </div>

              {medicines.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 border border-dashed rounded-xl border-slate-200">
                  No oral medications prescribed for this visit.
                </div>
              ) : (
                <div className="w-full overflow-hidden border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-600 font-bold uppercase text-[9.5px] tracking-wider bg-slate-100/80">
                        <th className="py-2 px-3 w-8">#</th>
                        <th className="py-2 px-3">Medicine & Strength</th>
                        <th className="py-2 px-3">Dosage Schedule</th>
                        <th className="py-2 px-3 text-center">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {medicines.map((m, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-400">{idx + 1}</td>
                          <td className="py-2.5 px-3">
                            <strong className="text-slate-900 block text-xs">{m.name}</strong>
                            <span className="text-[10px] text-slate-500">Dosage: {m.dosage}</span>
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-slate-700">
                            {m.timing}
                          </td>
                          <td className="py-2.5 px-3 text-center font-bold font-mono text-cyan-700">
                            {m.days} Days
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Clinical Instructions & Diet Precautions */}
            {notes && (
              <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs mb-4">
                <strong className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 block mb-1">
                  ⚠️ Doctor's Clinical Instructions & Diet Advice:
                </strong>
                <p className="text-amber-950 leading-relaxed font-medium text-[11px]">
                  {notes}
                </p>
              </div>
            )}

            {/* Footer: Signatures & Digital Verification */}
            <div className="pt-4 border-t border-slate-200 mt-4 flex items-end justify-between">
              <div className="text-[9.5px] text-slate-500 space-y-0.5">
                <div className="flex items-center gap-1 text-emerald-700 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Apex Dental System Digitally Verified E-Prescription</span>
                </div>
                <div>Take all medications strictly as directed. Do not self-stop antibiotic cycles.</div>
                <div>Official Clinic Desk: +91 83296 50472 • https://dental.garix.in</div>
              </div>

              <div className="text-right">
                <div className="inline-block text-center border-t border-slate-800 pt-1 min-w-[130px]">
                  <div className="font-serif italic font-bold text-xs text-slate-900">{resolvedDoctorName}</div>
                  <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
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
