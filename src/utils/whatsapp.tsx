import React from 'react'
import { getClinicConfig } from '../config/clinicConfig'

export const CLINIC_WHATSAPP_NUMBER = getClinicConfig().whatsappNumber

export const cleanPhoneNumber = (phone: string): string => {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) {
    return '91' + digits
  }
  return digits
}

export const getAppBaseUrl = (): string => {
  if (typeof window !== 'undefined' && window.location && window.location.origin) {
    return window.location.origin
  }
  return 'https://clinic-booking.garix.in'
}

export const getPatientTokenWhatsAppLink = (apt: {
  patientName: string
  tokenNumber: number
  chair: string
  timeSlot: string
  date: string
  concernTitle: string
  phone: string
  id?: string
}): string => {
  const clinic = getClinicConfig()
  const cleanPhone = cleanPhoneNumber(apt.phone)
  const trackerUrl = `${getAppBaseUrl()}/?token=${apt.tokenNumber}&phone=${encodeURIComponent(apt.phone)}&name=${encodeURIComponent(apt.patientName)}`
  const text = 
    `🩺 *${clinic.name} • Live Queue Token*\n\n` +
    `Hello *${apt.patientName}*, your appointment is confirmed! 🎉\n\n` +
    `📋 *Token:* #${apt.tokenNumber}\n` +
    `🚪 *Room:* ${apt.chair}\n` +
    `🕒 *Time Slot:* ${apt.timeSlot} (${apt.date})\n` +
    `🩺 *Visit Reason:* ${apt.concernTitle}\n\n` +
    `📲 *Open your live token tracker & profile directly (Zero login needed):*\n` +
    `${trackerUrl}\n\n` +
    `_You will receive an automated alert when 1 patient remains ahead. Zero waiting anxiety!_`
  
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
}

export const getCallChairWhatsAppLink = (apt: {
  patientName: string
  tokenNumber: number
  chair: string
  phone: string
  patientName_custom?: string
}): string => {
  const clinic = getClinicConfig()
  const cleanPhone = cleanPhoneNumber(apt.phone)
  const trackerUrl = `${getAppBaseUrl()}/?token=${apt.tokenNumber}&phone=${encodeURIComponent(apt.phone)}&name=${encodeURIComponent(apt.patientName)}`
  const text = 
    `🩺 *${clinic.name} • Doctor Ready*\n\n` +
    `Hello *${apt.patientName}*, the doctor is ready for you!\n\n` +
    `Please proceed directly to *${apt.chair}*. (Token #${apt.tokenNumber})\n\n` +
    `Live Queue Tracker: ${trackerUrl}`
  
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
}

export const getPatientSelfBookingWhatsAppLink = (apt: {
  patientName: string
  tokenNumber: number
  chair: string
  timeSlot: string
  date: string
  concernTitle: string
  phone?: string
}): string => {
  const clinic = getClinicConfig()
  const trackerUrl = `${getAppBaseUrl()}/?token=${apt.tokenNumber}&phone=${encodeURIComponent(apt.phone || '')}&name=${encodeURIComponent(apt.patientName)}`
  const text = 
    `🩺 *${clinic.name} • Appointment Confirmation*\n\n` +
    `Hello ${clinic.shortName}! I have confirmed my visit:\n\n` +
    `• Patient: *${apt.patientName}*\n` +
    (apt.phone ? `• WhatsApp: *${apt.phone}*\n` : '') +
    `• Token: *#${apt.tokenNumber}*\n` +
    `• Room: *${apt.chair}*\n` +
    `• Date & Slot: *${apt.date} at ${apt.timeSlot}*\n` +
    `• Concern: *${apt.concernTitle}*\n\n` +
    `📲 *Track Live Token & Personal Dashboard:*\n${trackerUrl}`
  
  return `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(text)}`
}

export const getPrescriptionWhatsAppLink = (params: {
  patientName: string
  phone: string
  medicines: Array<{ name: string; dosage: string; timing: string; days: number }>
  notes?: string
  doctorName?: string
}): string => {
  const clinic = getClinicConfig()
  const cleanPhone = cleanPhoneNumber(params.phone)
  const medList = params.medicines.map((m, idx) => 
    `${idx + 1}. *${m.name}* (${m.dosage})\n   ⤷ ${m.timing} for ${m.days} days`
  ).join('\n\n')

  const trackerUrl = `${getAppBaseUrl()}/?phone=${encodeURIComponent(params.phone)}&name=${encodeURIComponent(params.patientName)}&viewRx=true`

  const text = 
    `🩺 *${clinic.name} • Digital Prescription*\n\n` +
    `Patient: *${params.patientName}*\n` +
    `Doctor: *${params.doctorName || `${clinic.leadDoctor.name} (${clinic.leadDoctor.qualification})`}*\n` +
    `Date: *${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}*\n` +
    `────────────────────────\n\n` +
    `📋 *PRESCRIBED MEDICATIONS:*\n\n` +
    `${medList}\n\n` +
    (params.notes ? `⚠️ *Clinical Instructions:*\n_${params.notes}_\n\n` : '') +
    `📲 *View & Download Official PDF e-Rx:*\n${trackerUrl}\n\n` +
    `────────────────────────\n` +
    `_${clinic.name} • Automated Health Desk_\n` +
    `Clinic Helpline: ${clinic.phone}`

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
}

export const getPaymentReminderWhatsAppLink = (params: {
  patientName: string
  phone: string
  totalBilled: number
  totalPaid: number
  balanceDue: number
  procedureTitle?: string
}): string => {
  const clinic = getClinicConfig()
  const cleanPhone = cleanPhoneNumber(params.phone)
  const trackerUrl = `${getAppBaseUrl()}/?phone=${encodeURIComponent(params.phone)}&name=${encodeURIComponent(params.patientName)}`
  const text = 
    `🩺 *${clinic.name} • Treatment Balance Summary*\n\n` +
    `Dear *${params.patientName}*,\n` +
    `Thank you for trusting ${clinic.name} with your care!\n\n` +
    `📊 *Visit Account Overview:*\n` +
    (params.procedureTitle ? `• Consultation / Procedure: *${params.procedureTitle}*\n` : '') +
    `• Total Fee: *₹${params.totalBilled.toLocaleString('en-IN')}*\n` +
    `• Total Received: *₹${params.totalPaid.toLocaleString('en-IN')}*\n` +
    `• *Outstanding Balance: ₹${params.balanceDue.toLocaleString('en-IN')}*\n\n` +
    `📲 *View Ledger & Payment Receipts:*\n${trackerUrl}\n\n` +
    `💳 *Payment Options:*\n` +
    `You can settle this balance via UPI (GooglePay / PhonePe) to: *${clinic.upiId}* or pay at the front desk.\n\n` +
    `Warm regards,\n` +
    `${clinic.shortName} Accounts Team`

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
}

export const getShareTokenWhatsAppLink = (apt: {
  tokenNumber: number
  chair: string
  timeSlot: string
  date: string
  concernTitle: string
  phone?: string
  patientName?: string
}): string => {
  const clinic = getClinicConfig()
  const trackerUrl = `${getAppBaseUrl()}/?token=${apt.tokenNumber}&phone=${encodeURIComponent(apt.phone || '')}&name=${encodeURIComponent(apt.patientName || '')}`
  const text = 
    `🩺 *My Appointment at ${clinic.name}*\n\n` +
    `• Token: *#${apt.tokenNumber}*\n` +
    `• Room: *${apt.chair}*\n` +
    `• Time: *${apt.date} at ${apt.timeSlot}*\n` +
    `• Visit: *${apt.concernTitle}*\n\n` +
    `📲 *Track live queue:*\n${trackerUrl}`
  
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

export const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg 
    viewBox="0 0 24 24" 
    width="24" 
    height="24" 
    stroke="currentColor" 
    strokeWidth="0" 
    fill="currentColor" 
    className={className}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
)
