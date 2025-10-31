"use client"

import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts"

interface FunnelChartProps {
  data: Array<{
    stage: string
    count: number
    percentage: number
  }>
}

const COLORS = [
  "rgba(251, 207, 168, 0.95)",
  "rgba(254, 242, 232, 0.85)",
  "rgba(255, 255, 255, 0.75)",
  "rgba(255, 255, 255, 0.5)",
]

export function FunnelChart({ data }: FunnelChartProps) {
  return (
    <div className="bg-[var(--panel-800)] rounded-[var(--radius-md)] p-6 border border-[var(--border)] card-shimmer">
      <h3 className="text-lg font-semibold text-[var(--text-main)] mb-4">Funil de Vendas</h3>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical" margin={{ top: 10, right: 30, left: 80, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.04)" horizontal={false} />

          <XAxis type="number" stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} />

          <YAxis
            type="category"
            dataKey="stage"
            stroke="var(--muted)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            width={70}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "var(--panel-800)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)",
              color: "var(--text-main)",
              boxShadow: "var(--glass-shadow)",
            }}
            cursor={{ fill: "rgba(255, 255, 255, 0.02)" }}
            formatter={(value: number, name: string, props: any) => [
              `${value} leads (${props.payload.percentage}%)`,
              "Total",
            ]}
          />

          <Bar dataKey="count" radius={[0, 8, 8, 0]} animationDuration={650} animationEasing="ease-in-out">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
