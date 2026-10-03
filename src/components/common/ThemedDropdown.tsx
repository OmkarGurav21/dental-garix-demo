import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Check, Clock } from 'lucide-react'

export interface ThemedDropdownOption {
  id: string
  label: string
  badge?: string
  sublabel?: string
}

export interface ThemedDropdownProps {
  label?: string
  value: string
  onChange: (value: string) => void
  options: ThemedDropdownOption[]
  placeholder?: string
  isDark: boolean
  className?: string
}

export const ThemedDropdown: React.FC<ThemedDropdownProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  isDark,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const selectedOption = options.find((opt) => opt.id === value)

  // Close on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick)
      document.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1 pl-1">
          {label}
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full px-4 py-3 rounded-2xl text-xs font-semibold flex items-center justify-between transition-all duration-200 outline-none text-left cursor-pointer ${
          isDark
            ? 'bg-black/40 border border-white/10 text-white hover:border-white/20'
            : 'bg-white border border-slate-200 text-slate-900 shadow-xs hover:border-slate-300'
        } ${
          isOpen
            ? 'border-cyan-400 ring-2 ring-cyan-400/20 shadow-[0_0_20px_rgba(6,182,212,0.18)]'
            : ''
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {selectedOption ? (
            <div className="flex items-center gap-2 truncate">
              <span className="truncate">{selectedOption.label}</span>
              {selectedOption.badge && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 shrink-0 ${
                    isDark
                      ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-400/25'
                      : 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                  }`}
                >
                  <Clock className="w-2.5 h-2.5" />
                  {selectedOption.badge}
                </span>
              )}
            </div>
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </div>

        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-cyan-400' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className={`absolute left-0 right-0 top-full mt-2 z-50 p-1.5 rounded-2xl overflow-hidden backdrop-blur-2xl transition-all ${
              isDark
                ? 'bg-[#0D1525]/95 border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.15)] text-white'
                : 'bg-white/95 border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.15),inset_0_1px_2px_#ffffff] text-slate-900'
            }`}
          >
            <div className="max-h-60 overflow-y-auto space-y-1 p-0.5">
              {options.map((option) => {
                const isSelected = option.id === value
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      onChange(option.id)
                      setIsOpen(false)
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition-all duration-150 text-left group cursor-pointer ${
                      isSelected
                        ? isDark
                          ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-400/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                          : 'bg-cyan-50 text-cyan-900 font-bold border border-cyan-200 shadow-xs'
                        : isDark
                          ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex flex-col min-w-0 pr-2">
                      <span className="truncate">{option.label}</span>
                      {option.sublabel && (
                        <span className="text-[10px] text-slate-400 truncate">
                          {option.sublabel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {option.badge && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${
                            isSelected
                              ? isDark
                                ? 'bg-cyan-400/20 text-cyan-300'
                                : 'bg-cyan-100 text-cyan-800'
                              : isDark
                                ? 'bg-white/5 text-slate-400 group-hover:text-slate-300'
                                : 'bg-slate-100 text-slate-600 group-hover:text-slate-800'
                          }`}
                        >
                          <Clock className="w-2.5 h-2.5" />
                          {option.badge}
                        </span>
                      )}
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
