"use client"

import { Plus } from "lucide-react"

interface CreateFunnelCardProps {
  onClick: () => void
}

export function CreateFunnelCard({ onClick }: CreateFunnelCardProps) {
  return (
    <button
      onClick={onClick}
      className="bg-[var(--panel-800)] border-2 border-dashed border-[var(--border)] rounded-[var(--radius-md)] p-8 hover:border-[var(--accent-100)]/40 transition-all duration-[var(--transition-med)] flex flex-col items-center justify-center gap-3 min-h-[180px] group"
    >
      <div className="w-12 h-12 rounded-full bg-[rgba(251,207,168,0.1)] flex items-center justify-center group-hover:bg-[rgba(251,207,168,0.15)] transition-colors">
        <Plus className="w-6 h-6 text-[var(--accent-100)]" />
      </div>
      <div className="text-center">
        <p className="text-[var(--text-main)] font-medium mb-1">Criar Novo Funil</p>
        <p className="text-[var(--muted)] text-sm">Comece do zero</p>
      </div>
    </button>
  )
}
