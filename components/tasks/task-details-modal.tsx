"use client"

import { useState } from "react"
import { X, Calendar, ListChecks, MessageCircle, Trash2, Send, Plus } from "lucide-react"
import type { Task, TaskPriority, TaskStatus } from "@/lib/contexts/tasks-context"
import { DatePicker } from "./date-picker"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface TaskDetailsModalProps {
  task: Task
  isOpen: boolean
  onClose: () => void
  onUpdate: (updates: Partial<Task>) => void
  onDelete: () => void
  onAddSubtask: (title: string, assignee: string | null) => void
  onToggleSubtask: (subtaskId: string) => void
  onAddComment: (text: string, author: string) => void
}

const priorityOptions = [
  { value: "low" as TaskPriority, label: "Baixa", color: "#22c55e" },
  { value: "medium" as TaskPriority, label: "Média", color: "#eab308" },
  { value: "high" as TaskPriority, label: "Alta", color: "#f97316" },
  { value: "urgent" as TaskPriority, label: "Urgente", color: "#ef4444" },
]

const statusOptions = [
  { value: "backlog" as TaskStatus, label: "Backlog" },
  { value: "todo" as TaskStatus, label: "A Fazer" },
  { value: "doing" as TaskStatus, label: "Fazendo" },
  { value: "review" as TaskStatus, label: "Correções" },
  { value: "done" as TaskStatus, label: "Feito" },
]

const assigneeOptions = ["Thales Caires", "João Silva", "Maria Santos"]

export function TaskDetailsModal({
  task,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
  onAddSubtask,
  onToggleSubtask,
  onAddComment,
}: TaskDetailsModalProps) {
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("")
  const [showNewSubtask, setShowNewSubtask] = useState(false)
  const [commentText, setCommentText] = useState("")
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  if (!isOpen) return null

  const completedSubtasks = task.subtasks.filter((st) => st.completed).length
  const totalSubtasks = task.subtasks.length

  const handleAddSubtask = () => {
    if (newSubtaskTitle.trim()) {
      onAddSubtask(newSubtaskTitle.trim(), null)
      setNewSubtaskTitle("")
      setShowNewSubtask(false)
    }
  }

  const handleAddComment = () => {
    if (commentText.trim()) {
      onAddComment(commentText.trim(), "Thales Caires")
      setCommentText("")
    }
  }

  const handleDelete = () => {
    if (showDeleteConfirm) {
      onDelete()
      onClose()
    } else {
      setShowDeleteConfirm(true)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-[var(--panel-800)] border border-[var(--border)] rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto m-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
          <input
            type="text"
            value={task.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            className="text-xl font-semibold text-[var(--text-main)] bg-transparent border-none focus:outline-none flex-1"
          />
          <button
            onClick={onClose}
            className="text-[var(--muted)] hover:text-[var(--text-main)] transition-colors ml-4"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">Descrição</label>
            <textarea
              value={task.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
              placeholder="Adicione uma descrição..."
              rows={4}
              className="w-full bg-[var(--bg-900)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-[var(--text-main)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)] resize-none"
            />
          </div>

          {/* Status and Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-main)] mb-2">Status</label>
              <select
                value={task.status}
                onChange={(e) => onUpdate({ status: e.target.value as TaskStatus })}
                className="w-full bg-[var(--bg-900)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)]"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-main)] mb-2">Prioridade</label>
              <select
                value={task.priority}
                onChange={(e) => onUpdate({ priority: e.target.value as TaskPriority })}
                className="w-full bg-[var(--bg-900)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)]"
              >
                {priorityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Due Date and Assignee */}
          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-sm font-medium text-[var(--text-main)] mb-2">Data de Entrega</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowDatePicker(!showDatePicker)}
                  className="flex-1 bg-[var(--bg-900)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-left text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)] flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span className={task.dueDate ? "" : "text-[var(--muted)]"}>
                    {task.dueDate ? format(new Date(task.dueDate), "dd/MM/yyyy") : "Selecionar data"}
                  </span>
                </button>
                {task.dueDate && (
                  <button
                    onClick={() => onUpdate({ dueDate: null })}
                    className="px-3 bg-[var(--bg-900)] border border-[var(--border)] rounded-lg hover:bg-[rgba(255,255,255,0.05)] transition-colors"
                  >
                    <X className="w-4 h-4 text-[var(--muted)]" />
                  </button>
                )}
              </div>
              {showDatePicker && (
                <DatePicker
                  onSelect={(date) => {
                    onUpdate({ dueDate: date })
                    setShowDatePicker(false)
                  }}
                  onClose={() => setShowDatePicker(false)}
                />
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-main)] mb-2">Responsável</label>
              <select
                value={task.assignee || ""}
                onChange={(e) => onUpdate({ assignee: e.target.value || null })}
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

          {/* Subtasks */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-[var(--text-main)]" />
                <label className="text-sm font-medium text-[var(--text-main)]">Subtarefas</label>
                <span className="text-xs text-[var(--muted)]">
                  {completedSubtasks}/{totalSubtasks}
                </span>
              </div>
              <button
                onClick={() => setShowNewSubtask(true)}
                className="flex items-center gap-1 px-3 py-1.5 bg-[#22c55e] hover:bg-[#16a34a] text-white text-sm rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar
              </button>
            </div>

            <div className="space-y-2">
              {showNewSubtask && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddSubtask()}
                    placeholder="Nome da subtarefa..."
                    autoFocus
                    className="flex-1 bg-[var(--bg-900)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)]"
                  />
                  <button
                    onClick={handleAddSubtask}
                    className="px-3 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-white text-sm rounded-lg transition-colors"
                  >
                    Salvar
                  </button>
                </div>
              )}

              {task.subtasks.map((subtask) => (
                <div key={subtask.id} className="flex items-center gap-3 p-2 bg-[var(--bg-900)] rounded-lg">
                  <input
                    type="checkbox"
                    checked={subtask.completed}
                    onChange={() => onToggleSubtask(subtask.id)}
                    className="w-4 h-4 rounded border-[var(--border)] bg-transparent checked:bg-[var(--accent-100)] focus:ring-2 focus:ring-[var(--accent-100)]"
                  />
                  <span
                    className={`flex-1 text-sm ${subtask.completed ? "line-through text-[var(--muted)]" : "text-[var(--text-main)]"}`}
                  >
                    {subtask.title}
                  </span>
                  {subtask.assignee && (
                    <span className="px-2 py-0.5 bg-[rgba(255,255,255,0.1)] text-[var(--muted)] text-xs rounded">
                      {subtask.assignee}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Comments */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <MessageCircle className="w-4 h-4 text-[var(--text-main)]" />
              <label className="text-sm font-medium text-[var(--text-main)]">Comentários</label>
            </div>

            {task.comments.length === 0 ? (
              <p className="text-sm text-[var(--muted)] mb-3">Nenhum comentário ainda</p>
            ) : (
              <div className="space-y-3 mb-3">
                {task.comments.map((comment) => (
                  <div key={comment.id} className="p-3 bg-[var(--bg-900)] rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-[var(--text-main)]">{comment.author}</span>
                      <span className="text-xs text-[var(--muted)]">
                        {format(new Date(comment.timestamp), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-main)]">{comment.text}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
                placeholder="Adicionar um comentário... (Enter para enviar)"
                className="flex-1 bg-[var(--bg-900)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)]"
              />
              <button
                onClick={handleAddComment}
                className="flex items-center gap-1 px-4 py-2.5 bg-[#22c55e] hover:bg-[#16a34a] text-white text-sm rounded-lg transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                Enviar
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-[var(--border)]">
          <button
            onClick={onClose}
            className="px-4 py-2 text-[var(--text-main)] hover:bg-[rgba(255,255,255,0.05)] rounded-lg transition-colors"
          >
            Fechar
          </button>
          <button
            onClick={handleDelete}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              showDeleteConfirm
                ? "bg-red-500 hover:bg-red-600 text-white"
                : "text-red-500 hover:bg-[rgba(239,68,68,0.1)]"
            }`}
          >
            <Trash2 className="w-4 h-4" />
            {showDeleteConfirm ? "Confirmar Exclusão" : "Excluir"}
          </button>
        </div>
      </div>
    </div>
  )
}
