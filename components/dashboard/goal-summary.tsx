"use client"

import { calculaProjecao } from "@/lib/utils/calculations"
import { AnimatedNumber } from "./animated-number"
import { Calendar, TrendingUp, DollarSign } from "lucide-react"

interface GoalSummaryProps {
  meta_mensal: number
  faturamento_atual: number
  dias_no_mes: number
  dia_atual: number
}

export function GoalSummary({ meta_mensal, faturamento_atual, dias_no_mes, dia_atual }: GoalSummaryProps) {
  const projecao = calculaProjecao({
    meta_mensal,
    faturamento_atual,
    dias_no_mes,
    dia_atual,
  })

  const gap = meta_mensal - faturamento_atual
  const gapPercent = (gap / meta_mensal) * 100

  return (
    <div className="bg-[var(--panel-800)] rounded-[var(--radius-md)] p-6 border border-[var(--border)] card-shimmer">
      <h3 className="text-lg font-semibold text-[var(--text-main)] mb-6">Resumo de Metas</h3>

      <div className="space-y-4">
        {/* Days Progress */}
        <div className="flex items-center justify-between p-4 rounded-lg bg-[rgba(255,255,255,0.02)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[rgba(251,207,168,0.08)] flex items-center justify-center">
              <Calendar className="w-5 h-5 text-[var(--accent-100)]" strokeWidth={1.8} />
            </div>
            <div>
              <p className="text-sm text-[var(--muted)]">Progresso do Mês</p>
              <p className="text-lg font-semibold text-[var(--text-main)]">
                {dia_atual} / {dias_no_mes} dias
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-[var(--accent-100)]">
              <AnimatedNumber value={(dia_atual / dias_no_mes) * 100} format="percent" />
            </p>
          </div>
        </div>

        {/* Revenue Gap */}
        <div className="flex items-center justify-between p-4 rounded-lg bg-[rgba(255,255,255,0.02)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[rgba(251,207,168,0.08)] flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-[var(--accent-100)]" strokeWidth={1.8} />
            </div>
            <div>
              <p className="text-sm text-[var(--muted)]">Falta para Meta</p>
              <p className="text-lg font-semibold text-[var(--text-main)]">
                {new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                  minimumFractionDigits: 0,
                }).format(gap)}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-[var(--text-main)]">
              <AnimatedNumber value={gapPercent} format="percent" />
            </p>
          </div>
        </div>

        {/* Pace Indicator */}
        <div className="flex items-center justify-between p-4 rounded-lg bg-[rgba(255,255,255,0.02)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[rgba(251,207,168,0.08)] flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[var(--accent-100)]" strokeWidth={1.8} />
            </div>
            <div>
              <p className="text-sm text-[var(--muted)]">Ritmo Atual</p>
              <p className="text-lg font-semibold text-[var(--text-main)]">{projecao.ritmo}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-[var(--muted)]">vs. necessário</p>
            <p className="text-lg font-semibold text-[var(--accent-100)]">
              {((projecao.media_diaria / projecao.necessario_diario) * 100).toFixed(0)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
