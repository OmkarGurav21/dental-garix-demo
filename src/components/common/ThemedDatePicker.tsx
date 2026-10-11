import React, { useState, useId } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, X, Check } from 'lucide-react'

export interface ThemedDatePickerProps {
  isOpen: boolean
  onClose: () => void
  selectedDate: string // YYYY-MM-DD
  onSelectDate: (date: string) => void
  minDate?: string // YYYY-MM-DD (e.g. TODAY to prevent past selection)
  maxDate?: string // YYYY-MM-DD
  isDark: boolean
  title?: string
  subtitle?: string
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const DAYS_OF_WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

// Format date helper (safe from timezone offsets)
export const formatLocalDate = (year: number, monthZeroIndexed: number, day: number): string => {
  const y = year
  const m = String(monthZeroIndexed + 1).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const parseLocalDate = (dateStr: string): { year: number; month: number; day: number } => {
  const parts = dateStr.split('-').map(Number)
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    return { year: parts[0], month: parts[1] - 1, day: parts[2] }
  }
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() }
}

export const getLocalTodayString = (): string => {
  const now = new Date()
  return formatLocalDate(now.getFullYear(), now.getMonth(), now.getDate())
}

export const ThemedDatePicker: React.FC<ThemedDatePickerProps> = ({
  isOpen,
  onClose,
  selectedDate,
  onSelectDate,
  minDate,
  maxDate,
  isDark,
  title = 'Select Date',
  subtitle = 'Choose a day for appointments'
}) => {
  const parsed = parseLocalDate(selectedDate)
  const [viewYear, setViewYear] = useState<number>(parsed.year)
  const [viewMonth, setViewMonth] = useState<number>(parsed.month)
  const [previewDate, setPreviewDate] = useState<string>(selectedDate)

  const todayStr = getLocalTodayString()

  // Reset view to currently selected date when opened
  React.useEffect(() => {
    if (isOpen) {
      const p = parseLocalDate(selectedDate)
      setViewYear(p.year)
      setViewMonth(p.month)
      setPreviewDate(selectedDate)
    }
  }, [isOpen, selectedDate])

  if (!isOpen) return null

  // Navigation handlers
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear(prev => prev - 1)
    } else {
      setViewMonth(prev => prev - 1)
    }
  }

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear(prev => prev + 1)
    } else {
      setViewMonth(prev => prev + 1)
    }
  }

  // Calculate calendar grid days
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay() // 0 = Sun
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate()

  // Generate cells
  const cells: Array<{
    dayNumber: number
    dateStr: string
    isCurrentMonth: boolean
    isDisabled: boolean
    isSelected: boolean
    isToday: boolean
  }> = []

  // Trailing days from previous month
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i
    const prevMonthIdx = viewMonth === 0 ? 11 : viewMonth - 1
    const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear
    const dStr = formatLocalDate(prevYear, prevMonthIdx, d)
    cells.push({
      dayNumber: d,
      dateStr: dStr,
      isCurrentMonth: false,
      isDisabled: true, // Only allow picking from current viewed month
      isSelected: dStr === previewDate,
      isToday: dStr === todayStr,
    })
  }

  // Days in current month
  for (let d = 1; d <= daysInMonth; d++) {
    const dStr = formatLocalDate(viewYear, viewMonth, d)
    let isDisabled = false
    if (minDate && dStr < minDate) isDisabled = true
    if (maxDate && dStr > maxDate) isDisabled = true

    cells.push({
      dayNumber: d,
      dateStr: dStr,
      isCurrentMonth: true,
      isDisabled,
      isSelected: dStr === previewDate,
      isToday: dStr === todayStr,
    })
  }

  // Leading days from next month to complete the 35 or 42 grid
  const remainingCells = (7 - (cells.length % 7)) % 7
  for (let d = 1; d <= remainingCells; d++) {
    const nextMonthIdx = viewMonth === 11 ? 0 : viewMonth + 1
    const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear
    const dStr = formatLocalDate(nextYear, nextMonthIdx, d)
    cells.push({
      dayNumber: d,
      dateStr: dStr,
      isCurrentMonth: false,
      isDisabled: true,
      isSelected: dStr === previewDate,
      isToday: dStr === todayStr,
    })
  }

  const handleCellClick = (dStr: string, isDisabled: boolean) => {
    if (isDisabled) return
    setPreviewDate(dStr)
    onSelectDate(dStr)
    onClose()
  }

  // Quick jump presets
  const handleSelectToday = () => {
    if (minDate && todayStr < minDate) return
    setPreviewDate(todayStr)
    onSelectDate(todayStr)
    onClose()
  }

  const getTomorrowStr = () => {
    const now = new Date()
    now.setDate(now.getDate() + 1)
    return formatLocalDate(now.getFullYear(), now.getMonth(), now.getDate())
  }
  const tomorrowStr = getTomorrowStr()

  const handleSelectTomorrow = () => {
    if (minDate && tomorrowStr < minDate) return
    setPreviewDate(tomorrowStr)
    onSelectDate(tomorrowStr)
    onClose()
  }

  // Can we navigate backwards?
  const canGoPrevMonth = () => {
    if (!minDate) return true
    const minParsed = parseLocalDate(minDate)
    const currentViewDate = new Date(viewYear, viewMonth, 1)
    const minMonthDate = new Date(minParsed.year, minParsed.month, 1)
    return currentViewDate > minMonthDate
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
        
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity"
        />

        {/* Calendar Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className={`relative z-10 w-full max-w-[360px] p-5 sm:p-6 rounded-[32px] transition-all overflow-hidden ${
            isDark
              ? 'bg-[#0D1525]/95 border border-white/15 text-white shadow-[0_25px_70px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.15)]'
              : 'bg-white/95 border border-slate-200/90 text-slate-900 shadow-[0_25px_60px_rgba(15,23,42,0.18),inset_0_1px_2px_#ffffff]'
          } backdrop-blur-2xl`}
        >
          {/* Subtle Ambient Radial Highlight */}
          <div className="absolute top-0 right-0 w-44 h-44 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

          {/* Modal Header */}
          <div className="flex items-start justify-between mb-4 relative z-10">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">
                {title}
              </span>
              <h3 className="text-base font-extrabold tracking-tight mt-0.5">
                {subtitle}
              </h3>
            </div>
            <button
              onClick={onClose}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                isDark 
                  ? 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Month / Year Navigator Bar */}
          <div className="flex items-center justify-between px-1 py-2 mb-3 relative z-10">
            <h4 className="text-sm font-bold tracking-tight flex items-center gap-1.5">
              <span>{MONTH_NAMES[viewMonth]}</span>
              <span className="text-cyan-400 font-mono-num">{viewYear}</span>
            </h4>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                disabled={!canGoPrevMonth()}
                className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all ${
                  !canGoPrevMonth()
                    ? 'opacity-30 cursor-not-allowed'
                    : isDark
                      ? 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
                }`}
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all ${
                  isDark
                    ? 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
                }`}
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days of Week Row */}
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {DAYS_OF_WEEK.map((day) => (
              <span
                key={day}
                className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5 text-center mb-4">
            {cells.map((cell, idx) => {
              const isCellPreview = cell.dateStr === previewDate
              return (
                <button
                  key={`${cell.dateStr}-${idx}`}
                  type="button"
                  disabled={cell.isDisabled || !cell.isCurrentMonth}
                  onClick={() => handleCellClick(cell.dateStr, cell.isDisabled || !cell.isCurrentMonth)}
                  className={`h-9 w-full rounded-xl text-xs font-mono-num flex items-center justify-center relative transition-all duration-200 overflow-hidden ${
                    !cell.isCurrentMonth
                      ? 'opacity-20 cursor-default text-slate-500'
                      : cell.isDisabled
                        ? 'opacity-25 cursor-not-allowed text-slate-500'
                        : isCellPreview
                          ? isDark ? 'text-white' : 'text-slate-900'
                          : cell.isToday
                            ? isDark
                              ? 'border border-cyan-400/60 text-cyan-400 font-bold hover:bg-cyan-500/10'
                              : 'border border-cyan-500 text-cyan-600 font-bold hover:bg-cyan-50'
                            : isDark
                              ? 'text-slate-200 hover:bg-white/10 hover:text-white'
                              : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  {isCellPreview && (
                    <motion.div
                      layoutId="calendarSelectedCellPill"
                      className={`absolute inset-0 rounded-xl ${
                        isDark 
                          ? 'bg-cyan-500/25 border border-cyan-400/40 shadow-[0_0_18px_rgba(6,182,212,0.35)]' 
                          : 'bg-white shadow-xs border border-cyan-500/60'
                      }`}
                      transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }}
                    />
                  )}
                  <span className={`relative z-10 ${isCellPreview ? 'font-bold' : ''}`}>
                    {cell.dayNumber}
                  </span>
                  {/* Subtle Today Dot Indicator when not selected */}
                  {cell.isToday && !isCellPreview && (
                    <span className="absolute bottom-1 w-1 h-1 rounded-full bg-cyan-400" />
                  )}
                </button>
              )
            })}
          </div>

          {/* Quick Date Presets Bar with Consistent Fluid Motion Pill */}
          <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
            <div className={`flex items-center gap-1 p-1 rounded-full ${
              isDark ? 'bg-black/40 border border-white/10' : 'bg-slate-100 border border-slate-200'
            }`}>
              <button
                type="button"
                onClick={handleSelectToday}
                disabled={Boolean(minDate && todayStr < minDate)}
                className={`relative px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                  previewDate === todayStr
                    ? isDark ? 'text-white' : 'text-slate-900'
                    : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {previewDate === todayStr && (
                  <motion.div
                    layoutId="calendarPresetPill"
                    className={`absolute inset-0 rounded-full ${
                      isDark 
                        ? 'bg-cyan-500/20 border border-cyan-400/30' 
                        : 'bg-white shadow-xs border border-slate-200'
                    }`}
                    transition={{ type: 'spring', duration: 0.5 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Today
                </span>
              </button>

              <button
                type="button"
                onClick={handleSelectTomorrow}
                disabled={Boolean(minDate && tomorrowStr < minDate)}
                className={`relative px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                  previewDate === tomorrowStr
                    ? isDark ? 'text-white' : 'text-slate-900'
                    : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {previewDate === tomorrowStr && (
                  <motion.div
                    layoutId="calendarPresetPill"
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
            </div>

            {/* Currently Picked Preview */}
            <div className="text-right">
              <span className="text-[10px] text-cyan-400 font-bold block uppercase tracking-wider">
                {previewDate === todayStr ? 'Today' : previewDate === tomorrowStr ? 'Tomorrow' : 'Selected'}
              </span>
              <span className="text-[11px] font-mono-num font-semibold text-slate-400">
                {new Date(previewDate + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
              </span>
            </div>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  )
}
