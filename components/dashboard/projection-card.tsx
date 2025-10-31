"use client"

import { calculaProjecao, formatCurrency } from "@/lib/utils/calculations"
import { AnimatedNumber } from "./animated-number"
import { TrendingUp, TrendingDown, Target, DollarSign } from "lucide-react"
import { cn } from "@/lib/utils"

interface ProjectionCardProps {
  meta_mensal: number
  faturamento_atual: number
  dias_no_mes: number
  dia_atual: number
  media_diaria_real: number
  faturamento_hoje: number
}

export function ProjectionCard({
  meta_mensal,
  faturamento_atual,
  dias_no_mes,
  dia_atual,
  media_diaria_real,
  faturamento_hoje,
}: ProjectionCardProps) {
  const projecao = calculaProjecao({
    meta_mensal,
    faturamento_atual,
    dias_no_mes,
    dia_atual,
  })

  const isOnTrack = projecao.proj_final >= meta_mensal
  const progressClamped = Math.min(100, Math.max(0, projecao.progresso_percent))
  const isWarning = progressClamped < 80

  return (
    <div
      className={cn(
        "bg-[var(--panel-800)] rounded-[var(--radius-md)] p-6 border card-shimmer",
        isOnTrack ? "border-[var(--accent-100)]" : "border-[var(--border)]",
      )}
      style={{
        boxShadow: isOnTrack ? "0 0 20px rgba(251, 207, 168, 0.15)" : "var(--glass-shadow)",
      }}
    >
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-[var(--text-main)] mb-1">Projeção de Meta</h3>
          <p className="text-sm text-[var(--muted)]">
            Dia {dia_atual} de {dias_no_mes} • {projecao.dias_restantes} dias restantes
          </p>
        </div>

        <div
          className={cn(
            "px-3 py-1.5 rounded-lg flex items-center gap-2",
            isOnTrack ? "bg-[rgba(251,207,168,0.12)]" : "bg-[rgba(239,68,68,0.12)]",
          )}
        >
          {isOnTrack ? (
            <TrendingUp className="w-4 h-4 text-[var(--accent-100)]" />
          ) : (
            <TrendingDown className="w-4 h-4 text-[var(--destructive)]" />
          )}
          <span
            className={cn(
              "text-xs font-semibold",
              isOnTrack ? "text-[var(--accent-100)]" : "text-[var(--destructive)]",
            )}
          >
            {projecao.ritmo}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-[var(--muted)]">Progresso</span>
          <span className="text-sm font-semibold text-[var(--text-main)]">
            <AnimatedNumber value={progressClamped} format="percent" duration={900} />
          </span>
        </div>

        <div className="h-3 bg-[rgba(255,255,255,0.04)] rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-700 ease-out",
              isWarning && !isOnTrack && "animate-pulse",
            )}
            style={{
              width: `${progressClamped}%`,
              background: isOnTrack
                ? "linear-gradient(90deg, #FBCFA8, #FEF2E8)"
                : isWarning
                  ? "linear-gradient(90deg, #EF4444, #DC2626)"
                  : "linear-gradient(90deg, #F59E0B, #D97706)",
            }}
          />
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Current Revenue */}
        <div className="p-4 rounded-lg bg-[rgba(255,255,255,0.02)] border border-[var(--border)]">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-[var(--muted)]" />
            <span className="text-xs text-[var(--muted)]">Faturamento Atual</span>
          </div>
          <div className="text-xl font-semibold text-[var(--text-main)]">{formatCurrency(faturamento_atual)}</div>
        </div>

        <div
          className={cn(
            "p-4 rounded-lg border",
            faturamento_hoje > 0
              ? "bg-[rgba(251,207,168,0.06)] border-[rgba(251,207,168,0.2)]"
              : "bg-[rgba(255,255,255,0.02)] border-[var(--border)]",
          )}
        >
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-[var(--muted)]" />
            <span className="text-xs text-[var(--muted)]">Faturamento de Hoje</span>
          </div>
          <div
            className={cn(
              "text-xl font-semibold",
              faturamento_hoje > 0 ? "text-[var(--accent-100)]" : "text-[var(--text-main)]",
            )}
          >
            {formatCurrency(faturamento_hoje)}
          </div>
        </div>

        <div className="p-4 rounded-lg bg-[rgba(255,255,255,0.02)] border border-[var(--border)]">
          <span className="text-xs text-[var(--muted)] block mb-2">Média Diária Atual</span>
          <div className="text-lg font-semibold text-[var(--text-main)]">{formatCurrency(media_diaria_real)}</div>
        </div>

        {/* Required Daily */}
        <div className="p-4 rounded-lg bg-[rgba(255,255,255,0.02)] border border-[var(--border)]">
          <span className="text-xs text-[var(--muted)] block mb-2">Necessário por Dia</span>
          <div className="text-lg font-semibold text-[var(--text-main)]">
            {projecao.necessario_diario === Number.POSITIVE_INFINITY
              ? "N/A"
              : formatCurrency(projecao.necessario_diario)}
          </div>
        </div>
      </div>

      {/* Status Badge */}
      <div className="mt-6 pt-4 border-t border-[var(--border)]">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--muted)]">Meta do Mês</span>
          <span className="text-lg font-semibold text-[var(--text-main)]">{formatCurrency(meta_mensal)}</span>
        </div>

        {isOnTrack ? (
          <div className="mt-3 px-4 py-2 rounded-lg bg-[rgba(251,207,168,0.12)] border border-[rgba(251,207,168,0.2)] text-center">
            <span className="text-sm font-semibold text-[var(--accent-100)]">Meta provável: Atingida ✓</span>
          </div>
        ) : (
          <div className="mt-3 px-4 py-2 rounded-lg bg-[rgba(239,68,68,0.12)] border border-[rgba(239,68,68,0.2)] text-center">
            <span className="text-sm font-semibold text-[var(--destructive)]">
              Abaixo da meta • Faltam {formatCurrency(meta_mensal - faturamento_atual)}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
