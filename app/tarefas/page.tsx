"use client"

import { useState } from "react"
import { ClipboardList, Plus } from "lucide-react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { useTasks } from "@/lib/contexts/tasks-context"
import type { Task, TaskStatus } from "@/lib/contexts/tasks-context"
import { KanbanColumn } from "@/components/tasks/kanban-column"
import { NewTaskModal } from "@/components/tasks/new-task-modal"
import { TaskDetailsModal } from "@/components/tasks/task-details-modal"

const columns = [
  { title: "Backlog", status: "backlog" as TaskStatus, color: "#6b7280" },
  { title: "A Fazer", status: "todo" as TaskStatus, color: "#8b5cf6" },
  { title: "Fazendo", status: "doing" as TaskStatus, color: "#3b82f6" },
  { title: "Correções", status: "review" as TaskStatus, color: "#f97316" },
  { title: "Feito", status: "done" as TaskStatus, color: "#22c55e" },
]

export default function TarefasPage() {
  const { tasks, addTask, updateTask, deleteTask, addSubtask, toggleSubtask, addComment, getTasksByStatus } = useTasks()

  const [showNewTaskModal, setShowNewTaskModal] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  const handleDrop = (taskId: string, newStatus: TaskStatus) => {
    updateTask(taskId, { status: newStatus })
  }

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task)
  }

  const handleUpdateTask = (updates: Partial<Task>) => {
    if (selectedTask) {
      updateTask(selectedTask.id, updates)
      // Update local state to reflect changes immediately
      setSelectedTask({ ...selectedTask, ...updates })
    }
  }

  const handleDeleteTask = () => {
    if (selectedTask) {
      deleteTask(selectedTask.id)
      setSelectedTask(null)
    }
  }

  const handleAddSubtask = (title: string, assignee: string | null) => {
    if (selectedTask) {
      addSubtask(selectedTask.id, title, assignee)
      // Refresh selected task
      const updatedTask = tasks.find((t) => t.id === selectedTask.id)
      if (updatedTask) setSelectedTask(updatedTask)
    }
  }

  const handleToggleSubtask = (subtaskId: string) => {
    if (selectedTask) {
      toggleSubtask(selectedTask.id, subtaskId)
      // Refresh selected task
      const updatedTask = tasks.find((t) => t.id === selectedTask.id)
      if (updatedTask) setSelectedTask(updatedTask)
    }
  }

  const handleAddComment = (text: string, author: string) => {
    if (selectedTask) {
      addComment(selectedTask.id, text, author)
      // Refresh selected task
      const updatedTask = tasks.find((t) => t.id === selectedTask.id)
      if (updatedTask) setSelectedTask(updatedTask)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-900)]">
      <Sidebar />

      <main className="ml-[240px] p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <ClipboardList className="w-6 h-6 text-[var(--accent-100)]" />
            <h1 className="text-2xl font-bold text-[var(--text-main)]">
              Quadro de Tarefas <span className="text-[var(--muted)]">({tasks.length})</span>
            </h1>
          </div>
          <button
            onClick={() => setShowNewTaskModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#22c55e] hover:bg-[#16a34a] text-white rounded-lg transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            Nova Tarefa
          </button>
        </div>

        {/* Kanban Board */}
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-[var(--muted)] text-lg mb-4">Nenhuma tarefa criada ainda</p>
            <button
              onClick={() => setShowNewTaskModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-[#22c55e] hover:bg-[#16a34a] text-white rounded-lg transition-colors font-medium"
            >
              <Plus className="w-5 h-5" />
              Criar Primeira Tarefa
            </button>
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {columns.map((column) => {
              const columnTasks = getTasksByStatus(column.status)
              return (
                <KanbanColumn
                  key={column.status}
                  title={column.title}
                  status={column.status}
                  tasks={columnTasks}
                  count={columnTasks.length}
                  color={column.color}
                  onTaskClick={handleTaskClick}
                  onDrop={handleDrop}
                />
              )
            })}
          </div>
        )}
      </main>

      {/* Modals */}
      <NewTaskModal
        isOpen={showNewTaskModal}
        onClose={() => setShowNewTaskModal(false)}
        onCreate={(taskData) => addTask(taskData)}
      />

      {selectedTask && (
        <TaskDetailsModal
          task={selectedTask}
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
          onAddSubtask={handleAddSubtask}
          onToggleSubtask={handleToggleSubtask}
          onAddComment={handleAddComment}
        />
      )}
    </div>
  )
}
