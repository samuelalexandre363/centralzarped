"use client"

import { TrendingUp, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/lib/utils/calculations"

interface Campaign {
  id: string
  nome: string
  investimento: number
  leads: number
  vendas: number
  cpl: number
  roi?: number
}

interface CampaignRankingProps {
  campaigns: Campaign[]
}

export function CampaignRanking({ campaigns }: CampaignRankingProps) {
  // Sort by leads descending
  const sortedCampaigns = [...campaigns].sort((a, b) => b.leads - a.leads)

  return (
    <div className="bg-[var(--panel-800)] rounded-[var(--radius-md)] p-6 border border-[var(--border)] card-shimmer">
      <h3 className="text-lg font-semibold text-[var(--text-main)] mb-4">Ranking de Campanhas</h3>

      <div className="space-y-3">
        {sortedCampaigns.map((campaign, index) => {
          const roi =
            campaign.roi ||
            (campaign.vendas > 0 ? ((campaign.vendas * 1000 - campaign.investimento) / campaign.investimento) * 100 : 0)
          const isPositiveROI = roi > 0

          return (
            <div
              key={campaign.id}
              className="flex items-center gap-4 p-4 rounded-lg bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.04)] transition-all border-l-2 border-l-transparent hover:border-l-[var(--accent-100)] group"
            >
              {/* Rank */}
              <div className="w-8 h-8 rounded-full bg-[rgba(251,207,168,0.12)] flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-semibold text-[var(--accent-100)]">{index + 1}</span>
              </div>

              {/* Campaign Info */}
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-[var(--text-main)] truncate">{campaign.nome}</h4>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-[var(--muted)]">{campaign.leads} leads</span>
                  <span className="text-xs text-[var(--muted)]">•</span>
                  <span className="text-xs text-[var(--muted)]">{campaign.vendas} vendas</span>
                </div>
              </div>

              {/* Metrics */}
              <div className="flex items-center gap-4">
                {/* CPL Badge */}
                <div className="px-3 py-1.5 rounded-md bg-[rgba(251,207,168,0.08)] border border-[rgba(251,207,168,0.2)]">
                  <div className="text-xs text-[var(--muted)] mb-0.5">CPL</div>
                  <div className="text-sm font-semibold text-[var(--accent-100)]">{formatCurrency(campaign.cpl)}</div>
                </div>

                {/* ROI Badge */}
                <div
                  className={cn(
                    "px-3 py-1.5 rounded-md border",
                    isPositiveROI
                      ? "bg-[rgba(251,207,168,0.08)] border-[rgba(251,207,168,0.2)]"
                      : "bg-[rgba(239,68,68,0.08)] border-[rgba(239,68,68,0.2)]",
                  )}
                >
                  <div className="text-xs text-[var(--muted)] mb-0.5">ROI</div>
                  <div
                    className={cn(
                      "text-sm font-semibold flex items-center gap-1",
                      isPositiveROI ? "text-[var(--accent-100)]" : "text-[var(--destructive)]",
                    )}
                  >
                    {isPositiveROI ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {roi.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
