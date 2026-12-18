import React, { createContext, useContext, useState, useEffect } from 'react'
import { getClinicConfig, ClinicConfig } from '../config/clinicConfig'
import { sound } from '../utils/soundEngine'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

export interface PatientUser {
  name: string
  phone: string
  isLoggedIn: boolean
}

export interface PrescriptionItem {
  name: string
  dosage: string // e.g. "500mg" or "10ml"
  timing: string // e.g. "1-0-1 (After Food)"
  days: number
}

export interface PatientPrescription {
  medicines: PrescriptionItem[]
  notes?: string
  issuedAt?: string
  doctorName?: string
}

export interface InstallmentMilestone {
  installmentNumber: number
  amount: number
  dueDate?: string
  status: 'paid' | 'pending'
  paidAt?: string
}

export interface InstallmentPlan {
  totalAmount: number
  planType: 'full' | '2_split' | '3_split' | 'custom'
  milestones: InstallmentMilestone[]
}

export interface PatientAppointment {
  id: string
  tokenNumber: number
  patientName: string
  phone: string
  concernId: string
  concernTitle: string
  chair: string
  date: string // YYYY-MM-DD
  timeSlot: string
  status: 'confirmed' | 'waiting' | 'in_chair' | 'completed' | 'cancelled'
  createdAt: string
  estimatedWaitMinutes: number
  // Clinical & Historical Ledger Fields
  notes?: string
  prescription?: PatientPrescription
  billedAmount?: number
  paidAmount?: number
  installmentPlan?: InstallmentPlan
  isHistorical?: boolean
}

const sendBrowserNotification = (title: string, body: string) => {
  if (!('Notification' in window)) return
  if (Notification.permission === 'granted') {
    new Notification(title, { body })
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        new Notification(title, { body })
      }
    })
  }
}

interface QueueContextType {
  clinic: ClinicConfig
  isDark: boolean
  toggleTheme: () => void
  activeView: 'patient' | 'reception' | 'tv' | 'records'
  setActiveView: (view: 'patient' | 'reception' | 'tv' | 'records') => void
  patientUser: PatientUser | null
  loginPatient: (name: string, phone: string) => void
  logoutPatient: () => void
  appointments: PatientAppointment[]
  currentToken: number
  selectedDate: string // YYYY-MM-DD currently selected on reception desk
  setSelectedDate: (date: string) => void
  bookAppointment: (data: {
    patientName: string
    phone: string
    concernId: string
    timeSlot: string
    date?: string
  }) => PatientAppointment
  updateStatus: (id: string, newStatus: PatientAppointment['status']) => void
  advanceQueueWithConfirmation: () => void
  addWalkIn: (name: string, concernId: string, phone?: string, date?: string, timeSlot?: string) => void
  activeAppointment: PatientAppointment | null
  waitingCount: number
  completedCount: number
  myCurrentAppointment: PatientAppointment | null
  chairs: string[]
  getActiveAppointmentForChair: (chair: string, date?: string) => PatientAppointment | null
  getQueueAheadForAppointment: (apt: PatientAppointment) => {
    patientsAhead: number
    inChairPatient: PatientAppointment | null
    isNextUp: boolean
    isCurrentTurn: boolean
    isChairReady: boolean
  }
  updateAppointmentDetails: (id: string, updates: Partial<PatientAppointment>) => void
  addHistoricalRecord: (record: {
    patientName: string
    phone: string
    date: string
    concernTitle: string
    chair?: string
    notes?: string
    billedAmount?: number
    paidAmount?: number
    medicines?: PrescriptionItem[]
  }) => void
  addPrescriptionToAppointment: (
    appointmentId: string,
    prescription: {
      medicines: PrescriptionItem[]
      notes?: string
    }
  ) => void
  updateAppointmentBilling: (
    appointmentId: string,
    billedAmount: number,
    paidAmount: number
  ) => void
  updateInstallmentPlan: (
    appointmentId: string,
    plan: InstallmentPlan
  ) => void
  recordInstallmentPayment: (
    appointmentId: string,
    installmentNumber: number
  ) => void
  // Staff Authentication & Gate
  isStaffAuthenticated: boolean
  showStaffLoginModal: boolean
  setShowStaffLoginModal: (show: boolean) => void
  targetStaffView: 'reception' | 'tv' | 'records' | null
  setTargetStaffView: (view: 'reception' | 'tv' | 'records' | null) => void
  openStaffLogin: (targetView?: 'reception' | 'tv' | 'records') => void
  authenticateStaff: (pin: string) => boolean
  logoutStaff: () => void
}

const QueueContext = createContext<QueueContextType | undefined>(undefined)

// Helper to format date YYYY-MM-DD (local calendar aware)
export const getFormattedDate = (offsetDays: number = 0): string => {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const ALL_TIME_SLOTS = [
  '10:00 AM', '10:30 AM', '10:45 AM', '11:00 AM', '11:15 AM', '11:45 AM', 
  '12:00 PM', '12:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:15 PM'
]

export const getAvailableTimeSlots = (selectedDate: string, todayStr: string): string[] => {
  if (selectedDate !== todayStr) {
    return ALL_TIME_SLOTS
  }

  const now = new Date()
  const currentHours = now.getHours()
  const currentMinutes = now.getMinutes()

  return ALL_TIME_SLOTS.filter(slot => {
    const [time, modifier] = slot.split(' ')
    let [hours, minutes] = time.split(':').map(Number)

    if (modifier === 'PM' && hours < 12) hours += 12
    if (modifier === 'AM' && hours === 12) hours = 0

    if (currentHours > hours) return false
    if (currentHours === hours && currentMinutes >= minutes) return false

    return true
  })
}

const TODAY = getFormattedDate(0)
const YESTERDAY = getFormattedDate(-1)
const TOMORROW = getFormattedDate(1)

const buildInitialAppointments = (clinic: ClinicConfig): PatientAppointment[] => {
  const c0 = clinic.concerns[0]
  const c1 = clinic.concerns[1] || c0
  const c2 = clinic.concerns[2] || c0
  const c3 = clinic.concerns[3] || c0
  const c4 = clinic.concerns[4] || c0
  const c5 = clinic.concerns[5] || c0
  const med0 = clinic.drugPresets[0] || { name: 'Paracetamol 650mg', dosage: '650mg', timing: '1-1-1 (After Food)', days: 3 }
  const med1 = clinic.drugPresets[1] || { name: 'Augmentin 625mg', dosage: '625mg', timing: '1-0-1 (After Food)', days: 5 }
  const med2 = clinic.drugPresets[2] || { name: 'Pantoprazole 40mg', dosage: '40mg', timing: '1-0-0 (Before Breakfast)', days: 5 }

  return [
    // ── Longitudinal Past History (For Patient Profile & History Demos) ──
    {
      id: 'hist-rohan-1',
      tokenNumber: 0,
      patientName: 'Rohan Deshmukh',
      phone: '+91 98220 14589',
      concernId: c0.id,
      concernTitle: clinic.commonProcedures[0] || c0.title,
      chair: c0.chair,
      date: getFormattedDate(-75),
      timeSlot: '11:00 AM',
      status: 'completed',
      createdAt: '10:50 AM',
      estimatedWaitMinutes: 0,
      isHistorical: true,
      notes: 'Detailed clinical evaluation completed. Vitals stable (BP 120/80 mmHg). Started on initial 5-day medical course with follow-up advised.',
      billedAmount: 2500,
      paidAmount: 1500,
      prescription: {
        medicines: [
          { name: med1.name, dosage: med1.dosage, timing: med1.timing, days: med1.days },
          { name: med0.name, dosage: med0.dosage, timing: med0.timing, days: med0.days },
        ],
        notes: clinic.defaultRxNotes,
        issuedAt: getFormattedDate(-75),
        doctorName: clinic.leadDoctor.name,
      }
    },
    {
      id: 'hist-rohan-2',
      tokenNumber: 0,
      patientName: 'Rohan Deshmukh',
      phone: '+91 98220 14589',
      concernId: c2.id,
      concernTitle: clinic.commonProcedures[1] || c2.title,
      chair: c2.chair,
      date: getFormattedDate(-40),
      timeSlot: '04:00 PM',
      status: 'completed',
      createdAt: '03:45 PM',
      estimatedWaitMinutes: 0,
      isHistorical: true,
      notes: 'Follow-up review completed. Symptoms resolved satisfactorily and diagnostic parameters within normal limits.',
      billedAmount: 1800,
      paidAmount: 1800,
      prescription: {
        medicines: [
          { name: med2.name, dosage: med2.dosage, timing: med2.timing, days: med2.days }
        ],
        notes: 'Continue maintenance care and stay well hydrated.',
        issuedAt: getFormattedDate(-40),
        doctorName: clinic.leadDoctor.name,
      }
    },
    {
      id: 'hist-pooja-1',
      tokenNumber: 0,
      patientName: 'Pooja Kulkarni',
      phone: '+91 94230 77120',
      concernId: c3.id,
      concernTitle: clinic.commonProcedures[3] || c3.title,
      chair: c3.chair,
      date: getFormattedDate(-90),
      timeSlot: '02:30 PM',
      status: 'completed',
      createdAt: '02:15 PM',
      estimatedWaitMinutes: 0,
      isHistorical: true,
      notes: 'Outpatient session completed smoothly without discomfort. Post-visit care instructions shared on WhatsApp.',
      billedAmount: 2200,
      paidAmount: 2200,
    },
    // ── Yesterday (Completed records for past history audit) ──
    {
      id: 'apt-y1',
      tokenNumber: 28,
      patientName: 'Kunal Deshpande',
      phone: '+91 98224 88310',
      concernId: c0.id,
      concernTitle: c0.title,
      chair: c0.chair,
      date: YESTERDAY,
      timeSlot: '04:30 PM',
      status: 'completed',
      createdAt: '04:15 PM',
      estimatedWaitMinutes: 0,
    },
    {
      id: 'apt-y2',
      tokenNumber: 29,
      patientName: 'Meera Rajput',
      phone: '+91 97650 11980',
      concernId: c3.id,
      concernTitle: c3.title,
      chair: c3.chair,
      date: YESTERDAY,
      timeSlot: '05:15 PM',
      status: 'completed',
      createdAt: '05:00 PM',
      estimatedWaitMinutes: 0,
    },

    // ── Today's Active Live Queue ──
    {
      id: 'apt-1',
      tokenNumber: 12,
      patientName: 'Rohan Deshmukh',
      phone: '+91 98220 14589',
      concernId: c0.id,
      concernTitle: c0.title,
      chair: c0.chair,
      date: TODAY,
      timeSlot: '10:00 AM',
      status: 'in_chair',
      createdAt: '09:40 AM',
      estimatedWaitMinutes: 0,
    },
    {
      id: 'apt-2',
      tokenNumber: 13,
      patientName: 'Pooja Kulkarni',
      phone: '+91 94230 77120',
      concernId: c3.id,
      concernTitle: c3.title,
      chair: c3.chair,
      date: TODAY,
      timeSlot: '10:30 AM',
      status: 'waiting',
      createdAt: '10:15 AM',
      estimatedWaitMinutes: 8,
    },
    {
      id: 'apt-3',
      tokenNumber: 14,
      patientName: 'Vikram Joshi',
      phone: '+91 98501 32984',
      concernId: c2.id,
      concernTitle: c2.title,
      chair: c2.chair,
      date: TODAY,
      timeSlot: '10:45 AM',
      status: 'waiting',
      createdAt: '10:25 AM',
      estimatedWaitMinutes: 20,
    },
    {
      id: 'apt-4',
      tokenNumber: 15,
      patientName: 'Neha Shinde',
      phone: '+91 97644 89201',
      concernId: c1.id,
      concernTitle: c1.title,
      chair: c1.chair,
      date: TODAY,
      timeSlot: '11:15 AM',
      status: 'confirmed',
      createdAt: '09:00 AM',
      estimatedWaitMinutes: 45,
    },
    {
      id: 'apt-5',
      tokenNumber: 16,
      patientName: 'Amitabh Sen',
      phone: '+91 99211 44029',
      concernId: c4.id,
      concernTitle: c4.title,
      chair: c4.chair,
      date: TODAY,
      timeSlot: '11:45 AM',
      status: 'confirmed',
      createdAt: '09:15 AM',
      estimatedWaitMinutes: 75,
    },

    // ── Tomorrow (Upcoming Advance Bookings) ──
    {
      id: 'apt-t1',
      tokenNumber: 1,
      patientName: 'Shruti Gokhale',
      phone: '+91 98901 55670',
      concernId: c5.id,
      concernTitle: c5.title,
      chair: c5.chair,
      date: TOMORROW,
      timeSlot: '10:15 AM',
      status: 'confirmed',
      createdAt: '02:00 PM',
      estimatedWaitMinutes: 0,
    },
    {
      id: 'apt-t2',
      tokenNumber: 2,
      patientName: 'Tanmay Salunkhe',
      phone: '+91 98230 44901',
      concernId: c4.id,
      concernTitle: c4.title,
      chair: c4.chair,
      date: TOMORROW,
      timeSlot: '11:00 AM',
      status: 'confirmed',
      createdAt: '03:10 PM',
      estimatedWaitMinutes: 0,
    }
  ]
}

export const QueueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [clinic] = useState<ClinicConfig>(getClinicConfig())
  const [isDark, setIsDark] = useState<boolean>(true)
  const [activeView, setActiveView] = useState<'patient' | 'reception' | 'tv' | 'records'>('patient')
  const activeViewRef = React.useRef(activeView)
  React.useEffect(() => { activeViewRef.current = activeView }, [activeView])
  
  const [selectedDate, setSelectedDate] = useState<string>(TODAY)
  
  // Auth state for patient
  const [patientUser, setPatientUser] = useState<PatientUser | null>(() => {
    if (typeof window !== 'undefined' && window.location.search) {
      try {
        const urlParams = new URLSearchParams(window.location.search)
        const paramPhone = urlParams.get('phone')
        const paramName = urlParams.get('name')
        if (paramPhone || paramName) {
          return {
            name: paramName || 'Valued Patient',
            phone: paramPhone || '',
            isLoggedIn: true
          }
        }
      } catch {}
    }
    const saved = localStorage.getItem('garix_patient_user')
    return saved ? JSON.parse(saved) : null
  })

  // Staff Auth & Security Gate
  const [isStaffAuthenticated, setIsStaffAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('garix_staff_auth') === 'true'
  })
  const [showStaffLoginModal, setShowStaffLoginModal] = useState<boolean>(false)
  const [targetStaffView, setTargetStaffView] = useState<'reception' | 'tv' | 'records' | null>(null)

  const openStaffLogin = (targetView: 'reception' | 'tv' | 'records' = 'reception') => {
    if (isStaffAuthenticated) {
      setActiveView(targetView)
    } else {
      setTargetStaffView(targetView)
      setShowStaffLoginModal(true)
    }
  }

  const authenticateStaff = (pin: string): boolean => {
    if (pin === '2026' || pin === '1234') {
      setIsStaffAuthenticated(true)
      localStorage.setItem('garix_staff_auth', 'true')
      setShowStaffLoginModal(false)
      if (targetStaffView) {
        setActiveView(targetStaffView)
        setTargetStaffView(null)
      } else {
        setActiveView('reception')
      }
      return true
    }
    return false
  }

  const logoutStaff = () => {
    setIsStaffAuthenticated(false)
    localStorage.removeItem('garix_staff_auth')
    setActiveView('patient')
  }

  const handleSetActiveView = (view: 'patient' | 'reception' | 'tv' | 'records') => {
    if (view !== 'patient' && !isStaffAuthenticated) {
      setTargetStaffView(view)
      setShowStaffLoginModal(true)
      return
    }
    setActiveView(view)
  }

  const storageKey = `garix_clinic_queue_v5_${clinic.id}`
  const [appointments, setAppointments] = useState<PatientAppointment[]>(() => {
    const saved = localStorage.getItem(storageKey)
    return saved ? JSON.parse(saved) : buildInitialAppointments(clinic)
  })
  const [currentToken, setCurrentToken] = useState<number>(12)

  // Auto-login from WhatsApp Link Query Parameters (?token=...&phone=...&name=...)
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const urlParams = new URLSearchParams(window.location.search)
      const paramToken = urlParams.get('token')
      const paramPhone = urlParams.get('phone')
      const paramName = urlParams.get('name')

      if (paramToken || paramPhone || paramName) {
        let matchedApt: PatientAppointment | undefined
        if (paramToken) {
          matchedApt = appointments.find(a => String(a.tokenNumber) === paramToken.trim())
        }
        if (!matchedApt && paramPhone) {
          const cleanParamPhone = paramPhone.replace(/\D/g, '')
          matchedApt = appointments.find(a => {
            const cleanAptPhone = a.phone.replace(/\D/g, '')
            return cleanParamPhone.length >= 7 && cleanAptPhone.length >= 7 &&
              (cleanParamPhone.endsWith(cleanAptPhone.slice(-10)) || cleanAptPhone.endsWith(cleanParamPhone.slice(-10)))
          })
        }

        const resolvedName = matchedApt?.patientName || paramName || 'Valued Patient'
        const resolvedPhone = matchedApt?.phone || paramPhone || ''

        setPatientUser({
          name: resolvedName,
          phone: resolvedPhone,
          isLoggedIn: true
        })
        setActiveView('patient')
      }
    } catch {
      // url param error handling
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(appointments))
  }, [appointments, storageKey])

  useEffect(() => {
    if (patientUser) {
      localStorage.setItem('garix_patient_user', JSON.stringify(patientUser))
    } else {
      localStorage.removeItem('garix_patient_user')
    }
  }, [patientUser])

  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [isDark])

  const toggleTheme = () => setIsDark(prev => !prev)

  const loginPatient = (name: string, phone: string) => {
    const cleanInputPhone = phone.replace(/\D/g, '')
    const existing = appointments.find(a => {
      const cleanAptPhone = a.phone.replace(/\D/g, '')
      return cleanInputPhone.length >= 7 && cleanAptPhone.length >= 7 &&
        (cleanInputPhone.endsWith(cleanAptPhone.slice(-10)) || cleanAptPhone.endsWith(cleanInputPhone.slice(-10)))
    })

    let resolvedName = name.trim()
    if (existing && existing.patientName) {
      const existingName = existing.patientName.trim()
      // If existing record has a fuller name (e.g. "Yash Gurav") and user entered "Yash", preserve "Yash Gurav"
      if (existingName.toLowerCase().startsWith(resolvedName.toLowerCase()) && existingName.length > resolvedName.length) {
        resolvedName = existingName
      }
    }

    setPatientUser({ name: resolvedName, phone, isLoggedIn: true })
  }

  const logoutPatient = () => {
    setPatientUser(null)
  }

  // Row mapping helpers for Supabase (snake_case <-> camelCase)
  const mapRowToAppointment = (row: any): PatientAppointment => ({
    id: row.id,
    tokenNumber: Number(row.token_number),
    patientName: row.patient_name,
    phone: row.phone,
    concernId: row.concern_id,
    concernTitle: row.concern_title,
    chair: row.chair,
    date: row.date,
    timeSlot: row.time_slot,
    status: row.status,
    createdAt: row.created_at,
    estimatedWaitMinutes: Number(row.estimated_wait_minutes ?? 15),
  })

  const mapAppointmentToRow = (apt: PatientAppointment) => ({
    id: apt.id,
    clinic_id: clinic.id,
    token_number: apt.tokenNumber,
    patient_name: apt.patientName,
    phone: apt.phone,
    concern_id: apt.concernId,
    concern_title: apt.concernTitle,
    chair: apt.chair,
    date: apt.date,
    time_slot: apt.timeSlot,
    status: apt.status,
    created_at: apt.createdAt,
    estimated_wait_minutes: apt.estimatedWaitMinutes,
  })

  // Supabase Real-time Sync & Initial Fetch
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    // 1. Initial Load from Supabase
    const loadFromSupabase = async () => {
      try {
        const { data, error } = await supabase
          .from('appointments')
          .select('*')
          .order('token_number', { ascending: true })

        if (error) {
          console.warn('[Supabase] Fetch error:', error.message)
          return
        }

        if (data && data.length > 0) {
          const mapped = data.map(mapRowToAppointment)
          setAppointments(mapped)
          const activeChairApt = mapped.find(a => a.status === 'in_chair' && a.date === TODAY)
          if (activeChairApt) {
            setCurrentToken(activeChairApt.tokenNumber)
          }
        } else {
          // Seed Supabase with initial appointments so clinic has instant demo records
          const rows = buildInitialAppointments(clinic).map(mapAppointmentToRow)
          await supabase.from('appointments').upsert(rows)
        }
      } catch (err) {
        console.warn('[Supabase] Connection error:', err)
      }
    }

    loadFromSupabase()

    // 2. Realtime WebSocket Channel
    const channel = supabase
      .channel('public:appointments')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'appointments' },
        (payload: any) => {
          if (payload.eventType === 'INSERT') {
            const apt = mapRowToAppointment(payload.new)
            if (activeViewRef.current === 'reception') {
              sendBrowserNotification('New Patient Booked', `Token #${apt.tokenNumber} for ${apt.patientName}`)
            }
            setAppointments(prev => (prev.some(a => a.id === apt.id) ? prev : [...prev, apt]))
          } else if (payload.eventType === 'UPDATE') {
            const apt = mapRowToAppointment(payload.new)
            setAppointments(prev => {
              const oldApt = prev.find(a => a.id === apt.id)
              if (activeViewRef.current === 'reception' && oldApt && oldApt.status !== 'waiting' && apt.status === 'waiting') {
                sendBrowserNotification('Patient in Lobby', `Token #${apt.tokenNumber} - ${apt.patientName} just marked as arrived.`)
              }
              return prev.map(a => (a.id === apt.id ? apt : a))
            })
            if (apt.status === 'in_chair') {
              setCurrentToken(apt.tokenNumber)
              sound.speakToken(apt.tokenNumber.toString(), apt.chair)
            }
          } else if (payload.eventType === 'DELETE') {
            setAppointments(prev => prev.filter(a => a.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [isSupabaseConfigured])

  // Active metrics calculated for currently selected date
  const selectedDateAppointments = appointments.filter(a => a.date === selectedDate)
  const activeAppointment = selectedDateAppointments.find(a => a.status === 'in_chair') || null
  const waitingCount = selectedDateAppointments.filter(a => a.status === 'waiting').length
  const completedCount = selectedDateAppointments.filter(a => a.status === 'completed').length

  const chairs = clinic.chairs

  const getActiveAppointmentForChair = (chair: string, date: string = selectedDate) => {
    return appointments.find(a => a.date === date && a.chair === chair && a.status === 'in_chair') || null
  }

  const getQueueAheadForAppointment = (apt: PatientAppointment) => {
    if (apt.status === 'completed' || apt.status === 'cancelled') {
      return {
        patientsAhead: 0,
        inChairPatient: null,
        isNextUp: false,
        isCurrentTurn: false,
        isChairReady: false,
      }
    }

    if (apt.status === 'in_chair') {
      return {
        patientsAhead: 0,
        inChairPatient: apt,
        isNextUp: false,
        isCurrentTurn: true,
        isChairReady: false,
      }
    }

    // Look at appointments for the same date and same chair
    const chairApts = appointments.filter(a => a.date === apt.date && a.chair === apt.chair)
    const inChair = chairApts.find(a => a.status === 'in_chair') || null
    
    // Other patients waiting or confirmed ahead of this patient in this chair
    const ahead = chairApts.filter(a => 
      (a.status === 'waiting' || a.status === 'confirmed') && 
      a.id !== apt.id && 
      a.tokenNumber < apt.tokenNumber
    )

    const totalAhead = (inChair ? 1 : 0) + ahead.length

    return {
      patientsAhead: totalAhead,
      inChairPatient: inChair,
      isNextUp: totalAhead === 1,
      isCurrentTurn: false,
      isChairReady: totalAhead === 0 && !inChair,
    }
  }

  // Find if logged-in user has an appointment (clean phone match or name match)
  const myCurrentAppointment = patientUser 
    ? appointments.slice().reverse().find(a => {
        const cleanUserPhone = patientUser.phone.replace(/\D/g, '')
        const cleanAptPhone = a.phone.replace(/\D/g, '')
        const phoneMatch = cleanUserPhone.length >= 7 && cleanAptPhone.length >= 7 &&
          (cleanUserPhone.endsWith(cleanAptPhone.slice(-10)) || cleanAptPhone.endsWith(cleanUserPhone.slice(-10)))
        const nameMatch = a.patientName.trim().toLowerCase() === patientUser.name.trim().toLowerCase()
        return (phoneMatch || nameMatch) && a.status !== 'cancelled'
      }) || null
    : null

  const bookAppointment = (data: {
    patientName: string
    phone: string
    concernId: string
    timeSlot: string
    date?: string
  }) => {
    const aptDate = data.date || TODAY
    const concern = clinic.concerns.find(c => c.id === data.concernId) || clinic.concerns[0]
    const dateAppointments = appointments.filter(a => a.date === aptDate)
    const nextToken = dateAppointments.length > 0 
      ? Math.max(...dateAppointments.map(a => a.tokenNumber)) + 1 
      : 1
    
    const newApt: PatientAppointment = {
      id: `apt-${Date.now()}`,
      tokenNumber: nextToken,
      patientName: data.patientName,
      phone: data.phone,
      concernId: concern.id,
      concernTitle: concern.title,
      chair: concern.chair,
      date: aptDate,
      timeSlot: data.timeSlot,
      status: 'confirmed',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      estimatedWaitMinutes: waitingCount * 15 + 15,
    }

    setAppointments(prev => [...prev, newApt])
    sound.playBookingSuccess()

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('appointments')
        .insert([mapAppointmentToRow(newApt)])
        .then(({ error }) => {
          if (error) console.error('[Supabase] Insert error:', error.message)
        })
    }

    return newApt
  }

  const updateStatus = (id: string, newStatus: PatientAppointment['status']) => {
    const target = appointments.find(a => a.id === id)

    setAppointments(prev => prev.map(a => {
      if (a.id === id) {
        if (newStatus === 'in_chair') {
          setCurrentToken(a.tokenNumber)
          sound.speakToken(a.tokenNumber.toString(), a.chair)
        }
        return { ...a, status: newStatus }
      }
      // ONLY complete other appointments in the EXACT SAME CHAIR and DATE
      if (
        newStatus === 'in_chair' && 
        a.status === 'in_chair' && 
        a.id !== id && 
        target && 
        a.chair === target.chair && 
        a.date === target.date
      ) {
        return { ...a, status: 'completed' }
      }
      return a
    }))

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('appointments')
        .update({ status: newStatus })
        .eq('id', id)
        .then(({ error }) => {
          if (error) console.error('[Supabase] Update status error:', error.message)
        })

      if (newStatus === 'in_chair' && target) {
        supabase
          .from('appointments')
          .update({ status: 'completed' })
          .eq('status', 'in_chair')
          .eq('chair', target.chair)
          .eq('date', target.date)
          .neq('id', id)
      }
    }
  }

  const updateAppointmentDetails = (id: string, updates: Partial<PatientAppointment>) => {
    setAppointments(prev => prev.map(a => {
      if (a.id === id) {
        return { ...a, ...updates }
      }
      return a
    }))

    if (isSupabaseConfigured && supabase) {
      const dbUpdates: any = {}
      if (updates.date !== undefined) dbUpdates.date = updates.date
      if (updates.timeSlot !== undefined) dbUpdates.time_slot = updates.timeSlot
      if (updates.chair !== undefined) dbUpdates.chair = updates.chair
      if (updates.concernId !== undefined) dbUpdates.concern_id = updates.concernId
      if (updates.concernTitle !== undefined) dbUpdates.concern_title = updates.concernTitle
      if (updates.status !== undefined) dbUpdates.status = updates.status
      
      if (Object.keys(dbUpdates).length > 0) {
        supabase
          .from('appointments')
          .update(dbUpdates)
          .eq('id', id)
          .then(({ error }) => {
            if (error) console.error('[Supabase] Update details error:', error.message)
          })
      }
    }
  }

  const advanceQueueWithConfirmation = () => {
    const nextWaiting = selectedDateAppointments.find(a => a.status === 'waiting')
    if (nextWaiting) {
      updateStatus(nextWaiting.id, 'in_chair')
    } else {
      const nextConfirmed = selectedDateAppointments.find(a => a.status === 'confirmed')
      if (nextConfirmed) {
        updateStatus(nextConfirmed.id, 'in_chair')
      }
    }
  }

  const addWalkIn = (name: string, concernId: string, phone?: string, date?: string, timeSlot?: string) => {
    const concern = clinic.concerns.find(c => c.id === concernId) || clinic.concerns[0]
    
    // Assign tokens based on the selected date (or TODAY)
    const targetDate = date || TODAY
    const targetDateApts = appointments.filter(a => a.date === targetDate)
    const nextToken = targetDateApts.length > 0 
      ? Math.max(...targetDateApts.map(a => a.tokenNumber)) + 1 
      : 1
    
    // If it's for today and timeSlot is unspecified, status should be 'waiting' or 'confirmed'
    const isToday = targetDate === TODAY
    
    const newWalkIn: PatientAppointment = {
      id: `walkin-${Date.now()}`,
      tokenNumber: nextToken,
      patientName: name || `Walk-in Patient #${nextToken}`,
      phone: phone || 'Walk-in Desk',
      concernId: concern.id,
      concernTitle: concern.title,
      chair: concern.chair,
      date: targetDate,
      timeSlot: timeSlot || 'Now (Walk-in)',
      status: isToday && !timeSlot ? 'waiting' : 'confirmed',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      estimatedWaitMinutes: waitingCount * 15 + 10,
    }

    setAppointments(prev => [...prev, newWalkIn])

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('appointments')
        .insert([mapAppointmentToRow(newWalkIn)])
        .then(({ error }) => {
          if (error) console.error('[Supabase] Walk-in insert error:', error.message)
        })
    }
  }

  const addHistoricalRecord = (record: {
    patientName: string
    phone: string
    date: string
    concernTitle: string
    chair?: string
    notes?: string
    billedAmount?: number
    paidAmount?: number
    medicines?: PrescriptionItem[]
  }) => {
    const historicalApt: PatientAppointment = {
      id: `hist-${Date.now()}`,
      tokenNumber: 0,
      patientName: record.patientName,
      phone: record.phone,
      concernId: 'historical',
      concernTitle: record.concernTitle,
      chair: record.chair || clinic.chairs[0] || 'Room 1 (Consultation)',
      date: record.date,
      timeSlot: 'Historical Visit',
      status: 'completed',
      createdAt: '10:00 AM',
      estimatedWaitMinutes: 0,
      notes: record.notes,
      billedAmount: record.billedAmount || 0,
      paidAmount: record.paidAmount || 0,
      isHistorical: true,
      prescription: record.medicines && record.medicines.length > 0 ? {
        medicines: record.medicines,
        notes: record.notes,
        issuedAt: record.date,
        doctorName: clinic.leadDoctor.name,
      } : undefined
    }

    setAppointments(prev => [historicalApt, ...prev])
  }

  const addPrescriptionToAppointment = (
    appointmentId: string,
    prescriptionData: {
      medicines: PrescriptionItem[]
      notes?: string
    }
  ) => {
    setAppointments(prev => prev.map(a => {
      if (a.id === appointmentId) {
        return {
          ...a,
          prescription: {
            medicines: prescriptionData.medicines,
            notes: prescriptionData.notes,
            issuedAt: new Date().toISOString().split('T')[0],
            doctorName: clinic.leadDoctor.name,
          }
        }
      }
      return a
    }))
  }

  const updateAppointmentBilling = (
    appointmentId: string,
    billedAmount: number,
    paidAmount: number
  ) => {
    setAppointments(prev => prev.map(a => {
      if (a.id === appointmentId) {
        return {
          ...a,
          billedAmount,
          paidAmount
        }
      }
      return a
    }))
  }

  const updateInstallmentPlan = (
    appointmentId: string,
    plan: InstallmentPlan
  ) => {
    setAppointments(prev => prev.map(a => {
      if (a.id === appointmentId) {
        // Calculate new paid amount based on paid milestones
        const paidTotal = plan.milestones
          .filter(m => m.status === 'paid')
          .reduce((sum, m) => sum + m.amount, 0)

        return {
          ...a,
          billedAmount: plan.totalAmount,
          paidAmount: paidTotal,
          installmentPlan: plan
        }
      }
      return a
    }))
  }

  const recordInstallmentPayment = (
    appointmentId: string,
    installmentNumber: number
  ) => {
    setAppointments(prev => prev.map(a => {
      if (a.id === appointmentId && a.installmentPlan) {
        const updatedMilestones = a.installmentPlan.milestones.map(m => {
          if (m.installmentNumber === installmentNumber) {
            return {
              ...m,
              status: 'paid' as const,
              paidAt: new Date().toISOString().split('T')[0]
            }
          }
          return m
        })

        const paidTotal = updatedMilestones
          .filter(m => m.status === 'paid')
          .reduce((sum, m) => sum + m.amount, 0)

        return {
          ...a,
          paidAmount: paidTotal,
          installmentPlan: {
            ...a.installmentPlan,
            milestones: updatedMilestones
          }
        }
      }
      return a
    }))
  }

  return (
    <QueueContext.Provider
      value={{
        clinic,
        isDark,
        toggleTheme,
        activeView,
        setActiveView: handleSetActiveView,
        patientUser,
        loginPatient,
        logoutPatient,
        appointments,
        currentToken,
        selectedDate,
        setSelectedDate,
        bookAppointment,
        updateStatus,
        advanceQueueWithConfirmation,
        addWalkIn,
        activeAppointment,
        waitingCount,
        completedCount,
        myCurrentAppointment,
        chairs,
        getActiveAppointmentForChair,
        getQueueAheadForAppointment,
        updateAppointmentDetails,
        addHistoricalRecord,
        addPrescriptionToAppointment,
        updateAppointmentBilling,
        updateInstallmentPlan,
        recordInstallmentPayment,
        // Staff Authentication & Gate
        isStaffAuthenticated,
        showStaffLoginModal,
        setShowStaffLoginModal,
        targetStaffView,
        setTargetStaffView,
        openStaffLogin,
        authenticateStaff,
        logoutStaff,
      }}
    >
      {children}
    </QueueContext.Provider>
  )
}

export const useQueue = () => {
  const context = useContext(QueueContext)
  if (!context) throw new Error('useQueue must be used within QueueProvider')
  return context
}
