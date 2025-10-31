"use client"

import { useState } from "react"
import { MoreVertical, Edit, Copy, Trash2, Filter } from "lucide-react"
import type { Funnel } from "@/lib/contexts/funnel-context"

interface FunnelCardProps {
  funnel: Funnel
  onClick: () => void // Added onClick prop to make card clickable
  onEdit: () => void
  onDuplicate: () => void
  onDelete: () => void
}

export function FunnelCard({ funnel, onClick, onEdit, onDuplicate, onDelete }: FunnelCardProps) {
  const [showMenu, setShowMenu] = useState(false)

  const timeAgo = () => {
    const now = new Date()
    const updatedDate = funnel.updatedAt instanceof Date ? funnel.updatedAt : new Date(funnel.updatedAt)
    const diff = now.getTime() - updatedDate.getTime()
    const minutes = Math.floor(diff / 60000)
    if (minutes < 1) return "atualizado agora"
    if (minutes < 60) return `atualizado há ${minutes}min`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `atualizado há ${hours}h`
    const days = Math.floor(hours / 24)
    return `atualizado há ${days}d`
  }

  return (
    <div
      onClick={onClick}
      className="relative bg-[var(--panel-800)] border border-[var(--border)] rounded-[var(--radius-md)] p-5 hover:border-[var(--accent-100)]/20 transition-all duration-[var(--transition-med)] card-shimmer group cursor-pointer"
    >
      {/* Menu Button */}
      <button
        onClick={(e) => {
          e.stopPropagation() // Prevent card click when clicking menu button
          setShowMenu(!showMenu)
        }}
        className="absolute top-4 right-4 p-1.5 rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors"
        aria-label="Menu"
      >
        <MoreVertical className="w-4 h-4 text-[var(--muted)]" />
      </button>

      {/* Dropdown Menu */}
      {showMenu && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
          <div className="absolute top-12 right-4 z-20 bg-[var(--panel-800)] border border-[var(--border)] rounded-lg shadow-[var(--elev)] min-w-[160px] py-1">
            <button
              onClick={(e) => {
                e.stopPropagation() // Prevent card click when clicking menu items
                setShowMenu(false)
                onEdit()
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-main)] hover:bg-[rgba(255,255,255,0.05)] transition-colors"
            >
              <Edit className="w-4 h-4" />
              Editar
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation() // Prevent card click when clicking menu items
                setShowMenu(false)
                onDuplicate()
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-main)] hover:bg-[rgba(255,255,255,0.05)] transition-colors"
            >
              <Copy className="w-4 h-4" />
              Duplicar
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation() // Prevent card click when clicking menu items
                setShowMenu(false)
                onDelete()
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-[rgba(239,68,68,0.1)] transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Excluir
            </button>
          </div>
        </>
      )}

      {/* Card Content */}
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-lg bg-[rgba(251,207,168,0.1)] flex items-center justify-center flex-shrink-0">
          <Filter className="w-6 h-6 text-[var(--accent-100)]" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-[var(--text-main)] font-semibold text-base mb-1 truncate">{funnel.name}</h3>
          <p className="text-[var(--muted)] text-sm">
            {funnel.elements.length} {funnel.elements.length === 1 ? "elemento" : "elementos"}
          </p>
          <p className="text-[var(--muted)] text-xs mt-1">{timeAgo()}</p>
        </div>
      </div>
    </div>
  )
}
