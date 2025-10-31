"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  addDays,
  addWeeks,
  startOfWeek,
  endOfWeek,
} from "date-fns"
import { ptBR } from "date-fns/locale"

interface DatePickerProps {
  onSelect: (date: string) => void
  onClose: () => void
}

export function DatePicker({ onSelect, onClose }: DatePickerProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const quickOptions = [
    { label: "Hoje", date: new Date() },
    { label: "Amanhã", date: addDays(new Date(), 1) },
    { label: "Este final de semana", date: endOfWeek(new Date(), { locale: ptBR }) },
    { label: "Semana que vem", date: addWeeks(startOfWeek(new Date(), { locale: ptBR }), 1) },
    { label: "2 semanas", date: addWeeks(new Date(), 2) },
    { label: "4 semanas", date: addWeeks(new Date(), 4) },
  ]

  return (
    <div className="absolute top-full left-0 mt-2 z-50 bg-[var(--panel-800)] border border-[var(--border)] rounded-lg shadow-lg p-4 w-[400px]">
      <div className="flex gap-4">
        {/* Quick Options */}
        <div className="flex-1 space-y-1">
          {quickOptions.map((option) => (
            <button
              key={option.label}
              onClick={() => onSelect(option.date.toISOString())}
              className="w-full text-left px-3 py-2 text-sm text-[var(--text-main)] hover:bg-[rgba(255,255,255,0.05)] rounded transition-colors"
            >
              {option.label}
            </button>
          ))}
        </div>

        {/* Calendar */}
        <div className="flex-1">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="p-1 hover:bg-[rgba(255,255,255,0.05)] rounded transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-[var(--text-main)]" />
            </button>
            <span className="text-sm font-medium text-[var(--text-main)]">
              {format(currentMonth, "MMMM yyyy", { locale: ptBR })}
            </span>
            <button
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="p-1 hover:bg-[rgba(255,255,255,0.05)] rounded transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-[var(--text-main)]" />
            </button>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {["D", "S", "T", "Q", "Q", "S", "S"].map((day, i) => (
              <div key={i} className="text-center text-xs text-[var(--muted)] font-medium py-1">
                {day}
              </div>
            ))}
            {days.map((day) => (
              <button
                key={day.toISOString()}
                onClick={() => onSelect(day.toISOString())}
                className={`
                  text-center text-sm py-1.5 rounded transition-colors
                  ${isToday(day) ? "bg-[var(--accent-100)] text-[var(--bg-900)] font-medium" : "text-[var(--text-main)] hover:bg-[rgba(255,255,255,0.05)]"}
                  ${!isSameMonth(day, currentMonth) ? "opacity-30" : ""}
                `}
              >
                {format(day, "d")}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
