"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useMemo } from "react"
import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  parseISO,
} from "date-fns"

export type Lead = {
  id: string
  name: string
  date: string
  source: "Pago" | "Orgânico" | "Outros"
  stage:
    | "Contato Inicial"
    | "Proposta de Call"
    | "Follow Up"
    | "Call de Diagnóstico"
    | "Call de Fechamento"
    | "Negócio Fechado"
    | "Perdido"
  value: number
}

type DateRange = {
  start: Date
  end: Date
}

type MonthlyGoals = {
  [key: string]: number // key format: "YYYY-MM"
}

type DashboardContextType = {
  leads: Lead[]
  dateRange: DateRange
  dateFilter: "hoje" | "semana" | "mes" | "personalizado"
  setDateFilter: (filter: "hoje" | "semana" | "mes" | "personalizado") => void
  setCustomDateRange: (start: Date, end: Date) => void
  addLead: (lead: Omit<Lead, "id">) => void
  updateLead: (id: string, lead: Partial<Lead>) => void
  deleteLead: (id: string) => void
  filteredLeads: Lead[]
  exportLeadsToCSV: () => void
  monthlyGoals: MonthlyGoals
  getMonthlyGoal: (month: number, year: number) => number
  setMonthlyGoal: (month: number, year: number, goal: number) => void
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined)

const initialLeads: Lead[] = [
  { id: "1", name: "João Silva", date: "2025-01-15", source: "Pago", stage: "Contato Inicial", value: 5000 },
  { id: "2", name: "Maria Santos", date: "2025-01-18", source: "Orgânico", stage: "Proposta de Call", value: 7500 },
  { id: "3", name: "Pedro Costa", date: "2025-01-20", source: "Pago", stage: "Follow Up", value: 12000 },
  {
    id: "4",
    name: "Ana Oliveira",
    date: "2025-01-22",
    source: "Outros",
    stage: "Call de Diagnóstico",
    value: 8500,
  },
  {
    id: "5",
    name: "Carlos Ferreira",
    date: "2025-01-25",
    source: "Orgânico",
    stage: "Negócio Fechado",
    value: 15000,
  },
  { id: "6", name: "Juliana Lima", date: "2025-01-28", source: "Pago", stage: "Contato Inicial", value: 6000 },
  {
    id: "7",
    name: "Roberto Alves",
    date: "2025-02-01",
    source: "Orgânico",
    stage: "Call de Fechamento",
    value: 9000,
  },
  { id: "8", name: "Fernanda Souza", date: "2025-02-05", source: "Pago", stage: "Perdido", value: 4500 },
]

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads)
  const [dateFilter, setDateFilterState] = useState<"hoje" | "semana" | "mes" | "personalizado">("mes")
  const [customRange, setCustomRange] = useState<DateRange>({
    start: startOfMonth(new Date()),
    end: endOfMonth(new Date()),
  })
  const [monthlyGoals, setMonthlyGoals] = useState<MonthlyGoals>({
    "2025-0": 20000, // January 2025
    "2025-1": 20000, // February 2025
  })

  const dateRange = useMemo(() => {
    const now = new Date()
    switch (dateFilter) {
      case "hoje":
        return { start: startOfDay(now), end: endOfDay(now) }
      case "semana":
        return { start: startOfWeek(now, { weekStartsOn: 0 }), end: endOfWeek(now, { weekStartsOn: 0 }) }
      case "mes":
        return { start: startOfMonth(now), end: endOfMonth(now) }
      case "personalizado":
        return customRange
      default:
        return { start: startOfMonth(now), end: endOfMonth(now) }
    }
  }, [dateFilter, customRange])

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const leadDate = parseISO(lead.date)
      return isWithinInterval(leadDate, { start: dateRange.start, end: dateRange.end })
    })
  }, [leads, dateRange])

  const setDateFilter = useCallback((filter: "hoje" | "semana" | "mes" | "personalizado") => {
    setDateFilterState(filter)
  }, [])

  const setCustomDateRange = useCallback((start: Date, end: Date) => {
    setCustomRange({ start, end })
    setDateFilterState("personalizado")
  }, [])

  const addLead = useCallback((lead: Omit<Lead, "id">) => {
    const newLead: Lead = {
      ...lead,
      id: Date.now().toString(),
    }
    setLeads((prev) => [...prev, newLead])
  }, [])

  const updateLead = useCallback((id: string, updates: Partial<Lead>) => {
    setLeads((prev) => prev.map((lead) => (lead.id === id ? { ...lead, ...updates } : lead)))
  }, [])

  const deleteLead = useCallback((id: string) => {
    setLeads((prev) => prev.filter((lead) => lead.id !== id))
  }, [])

  const exportLeadsToCSV = useCallback(() => {
    const headers = ["Nome", "Data", "Origem", "Etapa", "Valor"]
    const rows = filteredLeads.map((lead) => [lead.name, lead.date, lead.source, lead.stage, lead.value.toString()])

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `leads_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [filteredLeads])

  const getMonthlyGoal = useCallback(
    (month: number, year: number) => {
      const key = `${year}-${month}`
      return monthlyGoals[key] || 20000 // Default to 20000 if not set
    },
    [monthlyGoals],
  )

  const setMonthlyGoal = useCallback((month: number, year: number, goal: number) => {
    const key = `${year}-${month}`
    setMonthlyGoals((prev) => ({ ...prev, [key]: goal }))
  }, [])

  return (
    <DashboardContext.Provider
      value={{
        leads,
        dateRange,
        dateFilter,
        setDateFilter,
        setCustomDateRange,
        addLead,
        updateLead,
        deleteLead,
        filteredLeads,
        exportLeadsToCSV,
        monthlyGoals,
        getMonthlyGoal,
        setMonthlyGoal,
      }}
    >
      {children}
    </DashboardContext.Provider>
  )
}

export function useDashboard() {
  const context = useContext(DashboardContext)
  if (context === undefined) {
    throw new Error("useDashboard must be used within a DashboardProvider")
  }
  return context
}
