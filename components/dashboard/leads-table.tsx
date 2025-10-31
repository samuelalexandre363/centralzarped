"use client"

import { useState } from "react"
import { formatCurrency } from "@/lib/utils/calculations"
import { cn } from "@/lib/utils"
import { MoreVertical, Download, Trash2, Edit2 } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useDashboard } from "@/lib/contexts/dashboard-context"
import type { Lead } from "@/lib/contexts/dashboard-context"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const etapaLabels: Record<Lead["stage"], string> = {
  "Contato Inicial": "Contato Inicial",
  "Proposta de Call": "Proposta de Call",
  "Follow Up": "Follow Up",
  "Call de Diagnóstico": "Call de Diagnóstico",
  "Call de Fechamento": "Call de Fechamento",
  "Negócio Fechado": "Negócio Fechado",
  Perdido: "Perdido",
}

const etapaColors: Record<Lead["stage"], string> = {
  "Contato Inicial": "bg-[rgba(251,207,168,0.12)] text-[var(--accent-100)] border-[rgba(251,207,168,0.2)]",
  "Proposta de Call": "bg-[rgba(254,242,232,0.12)] text-[var(--accent-50)] border-[rgba(254,242,232,0.2)]",
  "Follow Up": "bg-[rgba(59,130,246,0.12)] text-[#60A5FA] border-[rgba(59,130,246,0.2)]",
  "Call de Diagnóstico": "bg-[rgba(245,158,11,0.12)] text-[#FBBF24] border-[rgba(245,158,11,0.2)]",
  "Call de Fechamento": "bg-[rgba(168,85,247,0.12)] text-[#A855F7] border-[rgba(168,85,247,0.2)]",
  "Negócio Fechado": "bg-[rgba(34,197,94,0.12)] text-[#4ADE80] border-[rgba(34,197,94,0.2)]",
  Perdido: "bg-[rgba(239,68,68,0.12)] text-[#EF4444] border-[rgba(239,68,68,0.2)]",
}

const origemColors: Record<Lead["source"], string> = {
  Pago: "bg-[rgba(251,207,168,0.12)] text-[var(--accent-100)] border-[rgba(251,207,168,0.2)]",
  Orgânico: "bg-[rgba(34,197,94,0.12)] text-[#4ADE80] border-[rgba(34,197,94,0.2)]",
  Outros: "bg-[rgba(148,163,184,0.12)] text-[#94A3B8] border-[rgba(148,163,184,0.2)]",
}

export function LeadsTable() {
  const { filteredLeads, updateLead, deleteLead, exportLeadsToCSV } = useDashboard()
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set())
  const [editingCell, setEditingCell] = useState<{ id: string; field: string } | null>(null)
  const [editValue, setEditValue] = useState<string>("")

  const toggleLead = (id: string) => {
    const newSelected = new Set(selectedLeads)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedLeads(newSelected)
  }

  const toggleAll = () => {
    if (selectedLeads.size === filteredLeads.length) {
      setSelectedLeads(new Set())
    } else {
      setSelectedLeads(new Set(filteredLeads.map((l) => l.id)))
    }
  }

  const startEditing = (id: string, field: string, currentValue: string | number) => {
    setEditingCell({ id, field })
    setEditValue(currentValue.toString())
  }

  const saveEdit = () => {
    if (!editingCell) return

    const { id, field } = editingCell
    let value: any = editValue

    if (field === "value") {
      value = Number.parseFloat(editValue) || 0
    }

    updateLead(id, { [field]: value })
    setEditingCell(null)
    setEditValue("")
  }

  const cancelEdit = () => {
    setEditingCell(null)
    setEditValue("")
  }

  const handleBulkDelete = () => {
    selectedLeads.forEach((id) => deleteLead(id))
    setSelectedLeads(new Set())
  }

  const hasSelection = selectedLeads.size > 0

  return (
    <div className="bg-[var(--panel-800)] rounded-[var(--radius-md)] border border-[var(--border)] card-shimmer overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-[var(--border)]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-[var(--text-main)]">Gestão de Leads</h3>
            <p className="text-sm text-[var(--muted)] mt-1">{filteredLeads.length} leads no total</p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={exportLeadsToCSV}
              className="flex items-center gap-2 bg-transparent border-[var(--border)] text-[var(--text-main)] hover:bg-[rgba(255,255,255,0.02)]"
            >
              <Download className="w-4 h-4" strokeWidth={1.8} />
              Exportar CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {hasSelection && (
        <div className="sticky top-0 z-10 px-6 py-3 bg-[rgba(251,207,168,0.08)] border-b border-[rgba(251,207,168,0.2)] flex items-center justify-between animate-in slide-in-from-top-2">
          <span className="text-sm font-medium text-[var(--accent-100)]">{selectedLeads.size} selecionados</span>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-[var(--text-main)] hover:bg-[rgba(255,255,255,0.02)]"
              onClick={() => setSelectedLeads(new Set())}
            >
              Cancelar
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBulkDelete}
              className="flex items-center gap-2 text-[var(--destructive)] hover:bg-[rgba(239,68,68,0.08)]"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.8} />
              Excluir
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="text-left p-4 w-12">
                <Checkbox
                  checked={selectedLeads.size === filteredLeads.length && filteredLeads.length > 0}
                  onCheckedChange={toggleAll}
                />
              </th>
              <th className="text-left p-4 text-sm font-medium text-[var(--muted)]">Nome</th>
              <th className="text-left p-4 text-sm font-medium text-[var(--muted)]">Data</th>
              <th className="text-left p-4 text-sm font-medium text-[var(--muted)]">Origem</th>
              <th className="text-left p-4 text-sm font-medium text-[var(--muted)]">Etapa</th>
              <th className="text-left p-4 text-sm font-medium text-[var(--muted)]">Valor</th>
              <th className="text-left p-4 w-12"></th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.map((lead) => {
              const isSelected = selectedLeads.has(lead.id)

              return (
                <tr
                  key={lead.id}
                  className={cn(
                    "border-b border-[rgba(255,255,255,0.03)] transition-colors",
                    isSelected && "bg-[rgba(251,207,168,0.04)]",
                  )}
                  style={{
                    height: "52px",
                  }}
                >
                  <td className="p-4">
                    <Checkbox checked={isSelected} onCheckedChange={() => toggleLead(lead.id)} />
                  </td>

                  <td className="p-4">
                    {editingCell?.id === lead.id && editingCell?.field === "name" ? (
                      <Input
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={saveEdit}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit()
                          if (e.key === "Escape") cancelEdit()
                        }}
                        autoFocus
                        className="h-8 text-sm"
                      />
                    ) : (
                      <div
                        className="font-medium text-[var(--text-main)] cursor-pointer hover:text-[var(--accent-100)]"
                        onClick={() => startEditing(lead.id, "name", lead.name)}
                      >
                        {lead.name}
                      </div>
                    )}
                  </td>

                  <td className="p-4">
                    {editingCell?.id === lead.id && editingCell?.field === "date" ? (
                      <Input
                        type="date"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={saveEdit}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit()
                          if (e.key === "Escape") cancelEdit()
                        }}
                        autoFocus
                        className="h-8 text-sm"
                      />
                    ) : (
                      <div
                        className="text-sm text-[var(--muted)] cursor-pointer hover:text-[var(--text-main)]"
                        onClick={() => startEditing(lead.id, "date", lead.date)}
                      >
                        {new Date(lead.date).toLocaleDateString("pt-BR")}
                      </div>
                    )}
                  </td>

                  <td className="p-4">
                    {editingCell?.id === lead.id && editingCell?.field === "source" ? (
                      <Select
                        value={editValue}
                        onValueChange={(value) => {
                          updateLead(lead.id, { source: value as Lead["source"] })
                          setEditingCell(null)
                        }}
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pago">Pago</SelectItem>
                          <SelectItem value="Orgânico">Orgânico</SelectItem>
                          <SelectItem value="Outros">Outros</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <span
                        className={cn(
                          "inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer",
                          origemColors[lead.source],
                        )}
                        onClick={() => {
                          setEditingCell({ id: lead.id, field: "source" })
                          setEditValue(lead.source)
                        }}
                      >
                        {lead.source}
                      </span>
                    )}
                  </td>

                  <td className="p-4">
                    {editingCell?.id === lead.id && editingCell?.field === "stage" ? (
                      <Select
                        value={editValue}
                        onValueChange={(value) => {
                          updateLead(lead.id, { stage: value as Lead["stage"] })
                          setEditingCell(null)
                        }}
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Contato Inicial">Contato Inicial</SelectItem>
                          <SelectItem value="Proposta de Call">Proposta de Call</SelectItem>
                          <SelectItem value="Follow Up">Follow Up</SelectItem>
                          <SelectItem value="Call de Diagnóstico">Call de Diagnóstico</SelectItem>
                          <SelectItem value="Call de Fechamento">Call de Fechamento</SelectItem>
                          <SelectItem value="Negócio Fechado">Negócio Fechado</SelectItem>
                          <SelectItem value="Perdido">Perdido</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <span
                        className={cn(
                          "inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer",
                          etapaColors[lead.stage],
                        )}
                        onClick={() => {
                          setEditingCell({ id: lead.id, field: "stage" })
                          setEditValue(lead.stage)
                        }}
                      >
                        {etapaLabels[lead.stage]}
                      </span>
                    )}
                  </td>

                  <td className="p-4">
                    {editingCell?.id === lead.id && editingCell?.field === "value" ? (
                      <Input
                        type="number"
                        step="0.01"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={saveEdit}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit()
                          if (e.key === "Escape") cancelEdit()
                        }}
                        autoFocus
                        className="h-8 text-sm w-32"
                      />
                    ) : (
                      <div
                        className="font-medium text-[var(--text-main)] cursor-pointer hover:text-[var(--accent-100)]"
                        onClick={() => startEditing(lead.id, "value", lead.value)}
                      >
                        {lead.value > 0 ? formatCurrency(lead.value) : "-"}
                      </div>
                    )}
                  </td>

                  <td className="p-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-1 rounded hover:bg-[rgba(255,255,255,0.04)] transition-colors">
                          <MoreVertical className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.8} />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => startEditing(lead.id, "name", lead.name)}>
                          <Edit2 className="w-4 h-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => deleteLead(lead.id)} className="text-[var(--destructive)]">
                          <Trash2 className="w-4 h-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {filteredLeads.length === 0 && (
        <div className="p-12 text-center">
          <p className="text-[var(--muted)]">Nenhum lead encontrado para o período selecionado</p>
        </div>
      )}
    </div>
  )
}
