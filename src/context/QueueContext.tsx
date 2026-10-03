import React, { createContext, useContext, useState, useEffect } from 'react'
import { getClinicConfig, ClinicConfig } from '../config/clinicConfig'
import { sound } from '../utils/soundEngine'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

export interface PatientUser {
  name: string
  phone: string
  isLoggedIn: boolean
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
}

interface QueueContextType {
  clinic: ClinicConfig
  isDark: boolean
  toggleTheme: () => void
  activeView: 'patient' | 'reception' | 'tv'
  setActiveView: (view: 'patient' | 'reception' | 'tv') => void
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
  addWalkIn: (name: string, concernId: string) => void
  activeAppointment: PatientAppointment | null
  waitingCount: number
  completedCount: number
  myCurrentAppointment: PatientAppointment | null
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

const TODAY = getFormattedDate(0)
const YESTERDAY = getFormattedDate(-1)
const TOMORROW = getFormattedDate(1)

const initialAppointments: PatientAppointment[] = [
  // ── Yesterday (Completed records for past history audit) ──
  {
    id: 'apt-y1',
    tokenNumber: 28,
    patientName: 'Kunal Deshpande',
    phone: '+91 98224 88310',
    concernId: 'toothache',
    concernTitle: 'Toothache & Sensitivity',
    chair: 'Operatory 1',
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
    concernId: 'cleaning',
    concernTitle: 'Cleaning & Yellow Stains',
    chair: 'Operatory 2 (Aesthetic)',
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
    concernId: 'toothache',
    concernTitle: 'Toothache & Sensitivity',
    chair: 'Operatory 1',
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
    concernId: 'cleaning',
    concernTitle: 'Cleaning & Yellow Stains',
    chair: 'Operatory 2 (Aesthetic)',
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
    concernId: 'checkup',
    concernTitle: 'Routine Checkup & Consultation',
    chair: 'Operatory 1',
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
    concernId: 'braces',
    concernTitle: 'Crooked Teeth & Alignment',
    chair: 'Operatory 1',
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
    concernId: 'missing',
    concernTitle: 'Missing Tooth / Replacement',
    chair: 'Operatory 3 (Surgical)',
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
    concernId: 'braces',
    concernTitle: 'Crooked Teeth & Alignment',
    chair: 'Operatory 1',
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
    concernId: 'missing',
    concernTitle: 'Missing Tooth / Replacement',
    chair: 'Operatory 3 (Surgical)',
    date: TOMORROW,
    timeSlot: '11:00 AM',
    status: 'confirmed',
    createdAt: '03:10 PM',
    estimatedWaitMinutes: 0,
  }
]

export const QueueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [clinic] = useState<ClinicConfig>(getClinicConfig())
  const [isDark, setIsDark] = useState<boolean>(true)
  const [activeView, setActiveView] = useState<'patient' | 'reception' | 'tv'>('patient')
  const [selectedDate, setSelectedDate] = useState<string>(TODAY)
  
  // Auth state for patient
  const [patientUser, setPatientUser] = useState<PatientUser | null>(() => {
    const saved = localStorage.getItem('garix_patient_user')
    return saved ? JSON.parse(saved) : null
  })

  const [appointments, setAppointments] = useState<PatientAppointment[]>(() => {
    const saved = localStorage.getItem('garix_dental_queue_v3')
    return saved ? JSON.parse(saved) : initialAppointments
  })
  const [currentToken, setCurrentToken] = useState<number>(12)

  useEffect(() => {
    localStorage.setItem('garix_dental_queue_v3', JSON.stringify(appointments))
  }, [appointments])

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
    setPatientUser({ name, phone, isLoggedIn: true })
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
    clinic_id: 'apex-dental',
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
          const rows = initialAppointments.map(mapAppointmentToRow)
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
            setAppointments(prev => (prev.some(a => a.id === apt.id) ? prev : [...prev, apt]))
          } else if (payload.eventType === 'UPDATE') {
            const apt = mapRowToAppointment(payload.new)
            setAppointments(prev => prev.map(a => (a.id === apt.id ? apt : a)))
            if (apt.status === 'in_chair') {
              setCurrentToken(apt.tokenNumber)
              sound.playCalledInChair()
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

  // Find if logged-in user has an active/pending appointment
  const myCurrentAppointment = patientUser 
    ? appointments.slice().reverse().find(a => a.phone === patientUser.phone && a.status !== 'completed' && a.status !== 'cancelled') || null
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
    setAppointments(prev => prev.map(a => {
      if (a.id === id) {
        if (newStatus === 'in_chair') {
          setCurrentToken(a.tokenNumber)
          sound.playCalledInChair()
        }
        return { ...a, status: newStatus }
      }
      if (newStatus === 'in_chair' && a.status === 'in_chair' && a.id !== id) {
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

      if (newStatus === 'in_chair') {
        supabase
          .from('appointments')
          .update({ status: 'completed' })
          .eq('status', 'in_chair')
          .neq('id', id)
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

  const addWalkIn = (name: string, concernId: string) => {
    const concern = clinic.concerns.find(c => c.id === concernId) || clinic.concerns[0]
    const todayApts = appointments.filter(a => a.date === TODAY)
    const nextToken = todayApts.length > 0 
      ? Math.max(...todayApts.map(a => a.tokenNumber)) + 1 
      : 1
    
    const newWalkIn: PatientAppointment = {
      id: `walkin-${Date.now()}`,
      tokenNumber: nextToken,
      patientName: name || `Walk-in Patient #${nextToken}`,
      phone: 'Walk-in Desk',
      concernId: concern.id,
      concernTitle: concern.title,
      chair: concern.chair,
      date: TODAY,
      timeSlot: 'Now (Walk-in)',
      status: 'waiting',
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

  return (
    <QueueContext.Provider
      value={{
        clinic,
        isDark,
        toggleTheme,
        activeView,
        setActiveView,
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
