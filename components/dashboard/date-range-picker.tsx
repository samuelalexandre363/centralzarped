"use client"

import { useState } from "react"
import { Calendar } from "lucide-react"
import { cn } from "@/lib/utils"

interface DateRangePickerProps {
  onRangeSelect: (startDate: Date, endDate: Date) => void
  onClose: () => void
}

const months = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
]

const years = [2025, 2026, 2027, 2028, 2029, 2030]

export function DateRangePicker({ onRangeSelect, onClose }: DateRangePickerProps) {
  const [startMonth, setStartMonth] = useState<number | null>(null)
  const [startYear, setStartYear] = useState<number | null>(null)
  const [endMonth, setEndMonth] = useState<number | null>(null)
  const [endYear, setEndYear] = useState<number | null>(null)
  const [isSelectingStart, setIsSelectingStart] = useState(true)

  const handleMonthClick = (monthIndex: number, year: number) => {
    if (isSelectingStart) {
      setStartMonth(monthIndex)
      setStartYear(year)
      setIsSelectingStart(false)
    } else {
      // Validate that end date is after start date
      if (startYear && startMonth !== null) {
        const isValid = year > startYear || (year === startYear && monthIndex >= startMonth)

        if (isValid) {
          setEndMonth(monthIndex)
          setEndYear(year)

          // Create date objects and call callback
          const startDate = new Date(startYear, startMonth, 1)
          const endDate = new Date(year, monthIndex + 1, 0) // Last day of month
          onRangeSelect(startDate, endDate)
          onClose()
        }
      }
    }
  }

  const resetSelection = () => {
    setStartMonth(null)
    setStartYear(null)
    setEndMonth(null)
    setEndYear(null)
    setIsSelectingStart(true)
  }

  const isMonthInRange = (monthIndex: number, year: number) => {
    if (startYear === null || startMonth === null) return false
    if (endYear === null || endMonth === null) return false

    const current = year * 12 + monthIndex
    const start = startYear * 12 + startMonth
    const end = endYear * 12 + endMonth

    return current >= start && current <= end
  }

  const isMonthStart = (monthIndex: number, year: number) => {
    return startYear === year && startMonth === monthIndex
  }

  const isMonthEnd = (monthIndex: number, year: number) => {
    return endYear === year && endMonth === monthIndex
  }

  return (
    <div className="absolute top-full right-0 mt-2 w-[480px] bg-[var(--panel-800)] border border-[var(--border)] rounded-lg shadow-xl z-50 animate-in slide-in-from-top-2">
      <div className="p-4 border-b border-[var(--border)]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-[var(--text-main)]">
            {isSelectingStart ? "Selecione a data inicial" : "Selecione a data final"}
          </h3>
          <button onClick={onClose} className="text-[var(--muted)] hover:text-[var(--text-main)] transition-colors">
            ✕
          </button>
        </div>

        {startMonth !== null && startYear && (
          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <Calendar className="w-3 h-3" />
            <span>
              Início: {months[startMonth]} {startYear}
              {endMonth !== null && endYear && ` → Fim: ${months[endMonth]} ${endYear}`}
            </span>
            <button onClick={resetSelection} className="ml-auto text-[var(--accent-100)] hover:underline">
              Limpar
            </button>
          </div>
        )}
      </div>

      <div className="p-4 max-h-[400px] overflow-y-auto">
        {years.map((year) => (
          <div key={year} className="mb-6 last:mb-0">
            <h4 className="text-sm font-semibold text-[var(--text-main)] mb-3 sticky top-0 bg-[var(--panel-800)] py-2">
              {year}
            </h4>
            <div className="grid grid-cols-4 gap-2">
              {months.map((month, index) => {
                const inRange = isMonthInRange(index, year)
                const isStart = isMonthStart(index, year)
                const isEnd = isMonthEnd(index, year)

                return (
                  <button
                    key={month}
                    onClick={() => handleMonthClick(index, year)}
                    className={cn(
                      "px-3 py-2 rounded-md text-sm font-medium transition-all",
                      "hover:bg-[rgba(255,255,255,0.04)]",
                      inRange && "bg-[rgba(251,207,168,0.08)]",
                      (isStart || isEnd) && "bg-[var(--accent-100)] text-[var(--bg-900)]",
                      !inRange && !isStart && !isEnd && "text-[var(--muted)]",
                    )}
                  >
                    {month}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
