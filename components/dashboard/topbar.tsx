"use client"

import { Calendar, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { DateRangePicker } from "./date-range-picker"
import { useDashboard } from "@/lib/contexts/dashboard-context"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface TopbarProps {
  onNewLead?: () => void
}

export function Topbar({ onNewLead }: TopbarProps) {
  const { dateFilter, setDateFilter, dateRange, setCustomDateRange } = useDashboard()
  const [showDatePicker, setShowDatePicker] = useState(false)

  const handleFilterClick = (filter: "hoje" | "semana" | "mes") => {
    setShowDatePicker(false)
    setDateFilter(filter)
  }

  const handleDateRangeSelect = (startDate: Date, endDate: Date) => {
    setCustomDateRange(startDate, endDate)
    setShowDatePicker(false)
  }

  const formatDateRange = () => {
    const startMonth = format(dateRange.start, "MMMM 'de' yyyy", { locale: ptBR })
    const endMonth = format(dateRange.end, "MMMM 'de' yyyy", { locale: ptBR })

    if (startMonth === endMonth) {
      return startMonth.charAt(0).toUpperCase() + startMonth.slice(1)
    }

    return `${startMonth.charAt(0).toUpperCase() + startMonth.slice(1)} - ${endMonth.charAt(0).toUpperCase() + endMonth.slice(1)}`
  }

  return (
    <header className="fixed top-0 right-0 left-[240px] h-16 bg-[var(--panel-800)] border-b border-[var(--border)] z-40 transition-all duration-[var(--transition-med)]">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Left: Date Selector & Filters */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowDatePicker(!showDatePicker)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.04)] border border-[var(--border)] transition-all hover:-translate-y-0.5"
          >
            <Calendar className="w-4 h-4 text-[var(--accent-100)]" strokeWidth={1.8} />
            <span className="text-sm text-[var(--text-main)]">{formatDateRange()}</span>
          </button>

          <div className="flex items-center gap-2 relative">
            {(["hoje", "semana", "mes"] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => handleFilterClick(filter)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  dateFilter === filter
                    ? "bg-[var(--accent-100)] text-[var(--bg-900)]"
                    : "text-[var(--muted)] hover:text-[var(--text-main)] hover:bg-[rgba(255,255,255,0.02)]"
                }`}
              >
                {filter === "hoje" && "Hoje"}
                {filter === "semana" && "Semana"}
                {filter === "mes" && "Mês"}
              </button>
            ))}

            {showDatePicker && (
              <DateRangePicker onRangeSelect={handleDateRangeSelect} onClose={() => setShowDatePicker(false)} />
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          <Button
            onClick={onNewLead}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all hover:-translate-y-0.5"
            style={{
              background: "linear-gradient(90deg, #FBCFA8, #FEF2E8)",
              color: "var(--bg-900)",
            }}
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            Novo Lead
          </Button>
        </div>
      </div>
    </header>
  )
}
