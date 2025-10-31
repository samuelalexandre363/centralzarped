"use client"

import { useState } from "react"
import { X, Calendar, Package, FileText, Play, AlertCircle, CheckSquare } from "lucide-react"
import type { TaskPriority, TaskStatus } from "@/lib/contexts/tasks-context"
import { DatePicker } from "./date-picker"

interface NewTaskModalProps {
  isOpen: boolean
  onClose: () => void
  onCreate: (task: {
    title: string
    description: string
    priority: TaskPriority
    dueDate: string | null
    status: TaskStatus
    assignee: string | null
  }) => void
}

const priorityOptions = [
  { value: "low" as TaskPriority, label: "Baixa", color: "#22c55e" },
  { value: "medium" as TaskPriority, label: "Média", color: "#eab308" },
  { value: "high" as TaskPriority, label: "Alta", color: "#f97316" },
  { value: "urgent" as TaskPriority, label: "Urgente", color: "#ef4444" },
]

const statusOptions = [
  { value: "backlog" as TaskStatus, label: "Backlog", icon: Package },
  { value: "todo" as TaskStatus, label: "A Fazer", icon: FileText },
  { value: "doing" as TaskStatus, label: "Fazendo", icon: Play },
  { value: "review" as TaskStatus, label: "Correções", icon: AlertCircle },
  { value: "done" as TaskStatus, label: "Feito", icon: CheckSquare },
]

const assigneeOptions = ["Samuel"]

export function NewTaskModal({ isOpen, onClose, onCreate }: NewTaskModalProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState<TaskPriority>("low")
  const [dueDate, setDueDate] = useState<string | null>(null)
  const [status, setStatus] = useState<TaskStatus>("backlog")
  const [assignee, setAssignee] = useState<string | null>(null)
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [error, setError] = useState("")

  if (!isOpen) return null

  const handleSubmit = () => {
    if (!title.trim()) {
      setError("O título é obrigatório")
      return
    }

    onCreate({
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate,
      status,
      assignee,
    })

    // Reset form
    setTitle("")
    setDescription("")
    setPriority("low")
    setDueDate(null)
    setStatus("backlog")
    setAssignee(null)
    setError("")
    onClose()
  }

  const handleCancel = () => {
    setTitle("")
    setDescription("")
    setPriority("low")
    setDueDate(null)
    setStatus("backlog")
    setAssignee(null)
    setError("")
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleCancel} />

      {/* Modal */}
      <div className="relative bg-[var(--panel-800)] border border-[var(--border)] rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
          <h2 className="text-xl font-semibold text-[var(--text-main)]">Nova Tarefa</h2>
          <button
            onClick={handleCancel}
            className="text-[var(--muted)] hover:text-[var(--text-main)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">
              Título da Tarefa <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                setError("")
              }}
              placeholder="Ex: Desenvolver tela de login"
              className="w-full bg-[var(--bg-900)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-[var(--text-main)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)]"
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">Descrição</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva a tarefa..."
              rows={4}
              className="w-full bg-[var(--bg-900)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-[var(--text-main)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)] resize-none"
            />
          </div>

          {/* Priority and Due Date */}
          <div className="grid grid-cols-2 gap-4">
            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-main)] mb-2">Prioridade</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full bg-[var(--bg-900)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)]"
              >
                {priorityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Due Date */}
            <div className="relative">
              <label className="block text-sm font-medium text-[var(--text-main)] mb-2">Data de Entrega</label>
              <button
                onClick={() => setShowDatePicker(!showDatePicker)}
                className="w-full bg-[var(--bg-900)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-left text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)] flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span className={dueDate ? "" : "text-[var(--muted)]"}>
                  {dueDate ? new Date(dueDate).toLocaleDateString("pt-BR") : "Selecionar data"}
                </span>
              </button>
              {showDatePicker && (
                <DatePicker
                  onSelect={(date) => {
                    setDueDate(date)
                    setShowDatePicker(false)
                  }}
                  onClose={() => setShowDatePicker(false)}
                />
              )}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full bg-[var(--bg-900)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)]"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Assignee */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">Responsável</label>
            <select
              value={assignee || ""}
              onChange={(e) => setAssignee(e.target.value || null)}
              className="w-full bg-[var(--bg-900)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)]"
            >
              <option value="">Selecionar responsável</option>
              {assigneeOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-[var(--border)]">
          <button
            onClick={handleCancel}
            className="px-4 py-2 text-[var(--text-main)] hover:bg-[rgba(255,255,255,0.05)] rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-white rounded-lg transition-colors font-medium"
          >
            Criar Tarefa
          </button>
        </div>
      </div>
    </div>
  )
}
