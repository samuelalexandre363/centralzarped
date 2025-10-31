"use client"

import type { LucideIcon } from "lucide-react"
import { AnimatedNumber } from "./animated-number"
import { cn } from "@/lib/utils"

interface KpiCardProps {
  title: string
  value: number
  format?: "number" | "currency" | "percent"
  delta?: number
  deltaType?: "positive" | "negative" | "neutral"
  icon?: LucideIcon
  delay?: number
  className?: string
  onClick?: () => void
}

export function KpiCard({
  title,
  value,
  format = "number",
  delta,
  deltaType = "neutral",
  icon: Icon,
  delay = 0,
  className,
  onClick,
}: KpiCardProps) {
  return (
    <div
      className={cn(
        "card-shimmer bg-[var(--panel-800)] rounded-[var(--radius-md)] p-6 border border-[var(--border)]",
        "animate-in fade-in slide-in-from-bottom-3",
        deltaType === "positive" && "border-l-2 border-l-[var(--accent-100)]",
        deltaType === "negative" && "border-l-2 border-l-[var(--destructive)]",
        onClick && "cursor-pointer hover:border-[var(--accent-100)] transition-colors",
        className,
      )}
      style={{
        animationDelay: `${delay}ms`,
        animationDuration: "600ms",
        animationFillMode: "backwards",
        boxShadow: "var(--glass-shadow)",
      }}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p className="text-sm text-[var(--muted)] mb-1">{title}</p>
          <div className="text-3xl font-semibold text-[var(--text-main)]">
            <AnimatedNumber value={value} format={format} />
          </div>
        </div>

        {Icon && (
          <div className="w-10 h-10 rounded-lg bg-[rgba(251,207,168,0.08)] flex items-center justify-center">
            <Icon className="w-5 h-5 text-[var(--accent-100)]" strokeWidth={1.8} />
          </div>
        )}
      </div>

      {delta !== undefined && (
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-sm font-medium",
              deltaType === "positive" && "text-[var(--accent-100)]",
              deltaType === "negative" && "text-[var(--destructive)]",
              deltaType === "neutral" && "text-[var(--muted)]",
            )}
          >
            {delta > 0 ? "+" : ""}
            {delta}%
          </span>
          <span className="text-xs text-[var(--muted)]">vs. mês anterior</span>
        </div>
      )}
    </div>
  )
}
