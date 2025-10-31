"use client"

import type React from "react"
import { useState, useRef } from "react"
import { X, FileText } from "lucide-react"
import type { FunnelElement } from "@/lib/contexts/funnel-context"
import * as LucideIcons from "lucide-react"

interface CanvasElementProps {
  element: FunnelElement
  onDrag: (id: string, position: { x: number; y: number }) => void
  onDelete: (id: string) => void
  onConnectionHandleClick: (id: string, handle: "top" | "bottom", e: React.MouseEvent) => void
  isConnecting: boolean
  zoom: number
}

export function CanvasElement({
  element,
  onDrag,
  onDelete,
  onConnectionHandleClick,
  isConnecting,
  zoom,
}: CanvasElementProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const dragStartPos = useRef({ x: 0, y: 0 })
  const elementStartPos = useRef({ x: 0, y: 0 })

  const getIconComponent = (iconName: string) => {
    const IconComponent = (LucideIcons as any)[iconName]
    return IconComponent || FileText
  }

  const IconComponent = getIconComponent(element.icon)

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".connection-handle")) return
    if ((e.target as HTMLElement).closest(".delete-button")) return

    e.stopPropagation()
    setIsDragging(true)
    dragStartPos.current = { x: e.clientX, y: e.clientY }
    elementStartPos.current = { ...element.position }

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = (moveEvent.clientX - dragStartPos.current.x) / zoom
      const deltaY = (moveEvent.clientY - dragStartPos.current.y) / zoom

      onDrag(element.id, {
        x: elementStartPos.current.x + deltaX,
        y: elementStartPos.current.y + deltaY,
      })
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)
  }

  return (
    <div
      className="absolute"
      style={{
        left: element.position.x,
        top: element.position.y,
        zIndex: 10,
      }}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
    >
      <div
        className="connection-handle absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-[var(--accent-100)] border-2 border-[var(--bg-900)] z-20 cursor-pointer hover:scale-125 transition-transform"
        style={{ borderRadius: 0 }}
        onClick={(e) => onConnectionHandleClick(element.id, "top", e)}
      />

      {/* Element Card */}
      <div
        className="w-[200px] bg-[var(--panel-800)] border border-[var(--border)] rounded-lg p-4 cursor-move hover:border-[var(--accent-100)]/40 transition-all"
        onMouseDown={handleMouseDown}
        style={{
          boxShadow: isConnecting ? "0 0 0 2px var(--accent-100)" : undefined,
          userSelect: "none",
        }}
      >
        {/* Delete Button */}
        {showDelete && !isDragging && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(element.id)
            }}
            className="delete-button absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center transition-colors z-20"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        )}

        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${element.color}20` }}
          >
            <IconComponent className="w-5 h-5" style={{ color: element.color }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[var(--text-main)] truncate">{element.name}</p>
            <p className="text-xs text-[var(--muted)] capitalize">
              {element.type === "page" ? "Página" : "Personalizado"}
            </p>
          </div>
        </div>
      </div>

      <div
        className="connection-handle absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[var(--accent-100)] border-2 border-[var(--bg-900)] cursor-pointer hover:scale-125 transition-transform z-20"
        onClick={(e) => onConnectionHandleClick(element.id, "bottom", e)}
      />
    </div>
  )
}
