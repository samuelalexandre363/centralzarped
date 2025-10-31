"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, useCallback } from "react"

export type TaskPriority = "low" | "medium" | "high" | "urgent"
export type TaskStatus = "backlog" | "todo" | "doing" | "review" | "done"

export interface Subtask {
  id: string
  title: string
  completed: boolean
  assignee: string | null
}

export interface Comment {
  id: string
  text: string
  author: string
  timestamp: string
}

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
  assignee: string | null
  subtasks: Subtask[]
  comments: Comment[]
  createdAt: string
  updatedAt: string
}

interface TasksContextType {
  tasks: Task[]
  addTask: (task: Omit<Task, "id" | "createdAt" | "updatedAt" | "subtasks" | "comments">) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  addSubtask: (taskId: string, title: string, assignee: string | null) => void
  toggleSubtask: (taskId: string, subtaskId: string) => void
  addComment: (taskId: string, text: string, author: string) => void
  getTasksByStatus: (status: TaskStatus) => Task[]
}

const TasksContext = createContext<TasksContextType | undefined>(undefined)

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  // Load tasks from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("kanban-tasks")
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setTasks(parsed)
      } catch (error) {
        console.error("Error loading tasks:", error)
      }
    }
    setIsLoaded(true)
  }, [])

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("kanban-tasks", JSON.stringify(tasks))
    }
  }, [tasks, isLoaded])

  const addTask = useCallback((taskData: Omit<Task, "id" | "createdAt" | "updatedAt" | "subtasks" | "comments">) => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      subtasks: [],
      comments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setTasks((prev) => [...prev, newTask])
  }, [])

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              ...updates,
              updatedAt: new Date().toISOString(),
            }
          : task,
      ),
    )
  }, [])

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id))
  }, [])

  const addSubtask = useCallback((taskId: string, title: string, assignee: string | null) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === taskId) {
          const newSubtask: Subtask = {
            id: `subtask-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            title,
            completed: false,
            assignee,
          }
          return {
            ...task,
            subtasks: [...task.subtasks, newSubtask],
            updatedAt: new Date().toISOString(),
          }
        }
        return task
      }),
    )
  }, [])

  const toggleSubtask = useCallback((taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === taskId) {
          return {
            ...task,
            subtasks: task.subtasks.map((subtask) =>
              subtask.id === subtaskId ? { ...subtask, completed: !subtask.completed } : subtask,
            ),
            updatedAt: new Date().toISOString(),
          }
        }
        return task
      }),
    )
  }, [])

  const addComment = useCallback((taskId: string, text: string, author: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === taskId) {
          const newComment: Comment = {
            id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            text,
            author,
            timestamp: new Date().toISOString(),
          }
          return {
            ...task,
            comments: [...task.comments, newComment],
            updatedAt: new Date().toISOString(),
          }
        }
        return task
      }),
    )
  }, [])

  const getTasksByStatus = useCallback(
    (status: TaskStatus) => {
      return tasks.filter((task) => task.status === status)
    },
    [tasks],
  )

  return (
    <TasksContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        deleteTask,
        addSubtask,
        toggleSubtask,
        addComment,
        getTasksByStatus,
      }}
    >
      {children}
    </TasksContext.Provider>
  )
}

export function useTasks() {
  const context = useContext(TasksContext)
  if (!context) {
    throw new Error("useTasks must be used within a TasksProvider")
  }
  return context
}
