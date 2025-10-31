"use client"

import type React from "react"

import { Calendar, ListChecks } from "lucide-react"
import type { Task } from "@/lib/contexts/tasks-context"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface TaskCardProps {
  task: Task
  onClick: () => void
  onDragStart: (e: React.DragEvent) => void
  onDragEnd: (e: React.DragEvent) => void
}

const priorityConfig = {
  low: { color: "#22c55e", label: "Baixa" },
  medium: { color: "#eab308", label: "Média" },
  high: { color: "#f97316", label: "Alta" },
  urgent: { color: "#ef4444", label: "Urgente" },
}

export function TaskCard({ task, onClick, onDragStart, onDragEnd }: TaskCardProps) {
  const completedSubtasks = task.subtasks.filter((st) => st.completed).length
  const totalSubtasks = task.subtasks.length

  const formattedDate = task.dueDate ? format(new Date(task.dueDate), "dd 'de' MMM", { locale: ptBR }) : null

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className="bg-[var(--panel-800)] border border-[var(--border)] rounded-lg p-4 cursor-pointer hover:border-[var(--accent-100)] transition-all duration-200 group"
    >
      <h3 className="text-[var(--text-main)] font-medium mb-3 text-sm">{task.title}</h3>

      <div className="space-y-2">
        {/* Due Date */}
        {formattedDate && (
          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formattedDate}</span>
          </div>
        )}

        {/* Subtasks */}
        {totalSubtasks > 0 && (
          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <ListChecks className="w-3.5 h-3.5" />
            <span>
              {completedSubtasks}/{totalSubtasks}
            </span>
          </div>
        )}

        {/* Priority Badge */}
        <div className="flex items-center gap-2 pt-1">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: priorityConfig[task.priority].color }} />
          <span className="text-xs text-[var(--muted)]">{priorityConfig[task.priority].label}</span>
        </div>
      </div>
    </div>
  )
}
