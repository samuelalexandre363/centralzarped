"use client"

import type React from "react"

import { useState } from "react"
import type { Task, TaskStatus } from "@/lib/contexts/tasks-context"
import { TaskCard } from "./task-card"

interface KanbanColumnProps {
  title: string
  status: TaskStatus
  tasks: Task[]
  count: number
  color: string
  onTaskClick: (task: Task) => void
  onDrop: (taskId: string, newStatus: TaskStatus) => void
}

export function KanbanColumn({ title, status, tasks, count, color, onTaskClick, onDrop }: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const taskId = e.dataTransfer.getData("taskId")
    if (taskId) {
      onDrop(taskId, status)
    }
  }

  return (
    <div className="flex flex-col min-w-[280px] flex-1">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <h2 className="text-[var(--text-main)] font-semibold text-sm">{title}</h2>
        <span
          className="px-2 py-0.5 rounded-full text-xs font-medium"
          style={{
            backgroundColor: `${color}20`,
            color: color,
          }}
        >
          {count}
        </span>
      </div>

      {/* Column Content */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex-1 rounded-lg p-3 transition-all duration-200 min-h-[400px] ${
          isDragOver
            ? "bg-[rgba(251,207,168,0.08)] border-2 border-dashed border-[var(--accent-100)]"
            : "bg-[rgba(255,255,255,0.02)] border border-[var(--border)]"
        }`}
      >
        {tasks.length === 0 ? (
          <p className="text-[var(--muted)] text-sm text-center mt-8">Arraste tarefas aqui</p>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onClick={() => onTaskClick(task)}
                onDragStart={(e) => {
                  e.dataTransfer.setData("taskId", task.id)
                }}
                onDragEnd={() => {}}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
