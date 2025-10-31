"use client"

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { useDashboard } from "@/lib/contexts/dashboard-context"
import { useMemo } from "react"
import { format, parseISO } from "date-fns"
import { ptBR } from "date-fns/locale"

export function LeadsChart() {
  const { filteredLeads } = useDashboard()

  const chartData = useMemo(() => {
    const groupedByDate = filteredLeads.reduce(
      (acc, lead) => {
        const date = lead.date
        if (!acc[date]) {
          acc[date] = { date, organico: 0, pago: 0 }
        }

        if (lead.source === "Orgânico") {
          acc[date].organico += 1
        } else if (lead.source === "Pago") {
          acc[date].pago += 1
        }

        return acc
      },
      {} as Record<string, { date: string; organico: number; pago: number }>,
    )

    const sortedData = Object.values(groupedByDate).sort((a, b) => {
      return new Date(a.date).getTime() - new Date(b.date).getTime()
    })

    return sortedData.map((item) => ({
      date: format(parseISO(item.date), "dd/MM", { locale: ptBR }),
      organico: item.organico,
      pago: item.pago,
    }))
  }, [filteredLeads])

  const maxLeads = useMemo(() => {
    const maxValue = Math.max(...chartData.flatMap((d) => [d.organico, d.pago]), 0)
    return Math.max(50, Math.ceil(maxValue / 10) * 10) // Round up to nearest 10
  }, [chartData])

  return (
    <div className="bg-[var(--panel-800)] rounded-[var(--radius-md)] p-6 border border-[var(--border)] card-shimmer">
      <h3 className="text-lg font-semibold text-[var(--text-main)] mb-4">Leads ao Longo do Tempo</h3>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorOrganico" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="rgba(251, 207, 168, 0.95)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="rgba(251, 207, 168, 0.95)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorPago" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="rgba(254, 242, 232, 0.95)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="rgba(254, 242, 232, 0.95)" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.04)" vertical={false} />

          <XAxis dataKey="date" stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} dy={10} />

          <YAxis
            stroke="var(--muted)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            dx={-10}
            domain={[0, maxLeads]}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "var(--panel-800)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)",
              color: "var(--text-main)",
              boxShadow: "var(--glass-shadow)",
            }}
            labelStyle={{ color: "var(--text-main)", marginBottom: "4px" }}
            itemStyle={{ color: "var(--text-main)" }}
          />

          <Area
            type="monotone"
            dataKey="organico"
            stroke="rgba(251, 207, 168, 0.95)"
            strokeWidth={3}
            fill="url(#colorOrganico)"
            strokeLinejoin="round"
            animationDuration={650}
            animationEasing="ease-in-out"
          />

          <Area
            type="monotone"
            dataKey="pago"
            stroke="rgba(254, 242, 232, 0.95)"
            strokeWidth={3}
            fill="url(#colorPago)"
            strokeLinejoin="round"
            animationDuration={650}
            animationEasing="ease-in-out"
          />
        </AreaChart>
      </ResponsiveContainer>

      <div className="flex items-center justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "rgba(251, 207, 168, 0.95)" }} />
          <span className="text-sm text-[var(--muted)]">Orgânico</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "rgba(254, 242, 232, 0.95)" }} />
          <span className="text-sm text-[var(--muted)]">Pago</span>
        </div>
      </div>
    </div>
  )
}
