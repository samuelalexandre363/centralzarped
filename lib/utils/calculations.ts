interface ProjecaoInput {
  meta_mensal: number
  faturamento_atual: number
  dias_no_mes: number
  dia_atual: number
}

interface ProjecaoResult {
  proj_final: number
  progresso_percent: number
  dias_restantes: number
  media_diaria: number
  necessario_diario: number
  ritmo: string
}

export function calculaProjecao({
  meta_mensal,
  faturamento_atual,
  dias_no_mes,
  dia_atual,
}: ProjecaoInput): ProjecaoResult {
  const dias_restantes = Math.max(0, dias_no_mes - dia_atual)
  const media_diaria = dia_atual > 0 ? faturamento_atual / dia_atual : 0
  const proj_final = media_diaria * dias_no_mes
  const progresso_percent = meta_mensal > 0 ? (faturamento_atual / meta_mensal) * 100 : 0
  const necessario_diario =
    dias_restantes > 0 ? (meta_mensal - faturamento_atual) / dias_restantes : Number.POSITIVE_INFINITY

  let ritmo: string
  if (proj_final >= meta_mensal * 1.1) {
    ritmo = "Acima da meta"
  } else if (proj_final >= meta_mensal) {
    ritmo = "No ritmo"
  } else if (proj_final >= meta_mensal * 0.8) {
    ritmo = "Quase lá"
  } else {
    ritmo = "Abaixo da meta"
  }

  return {
    proj_final,
    progresso_percent,
    dias_restantes,
    media_diaria,
    necessario_diario,
    ritmo,
  }
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}
