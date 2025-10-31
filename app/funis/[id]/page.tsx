"use client"

import type React from "react"

import { useParams, useRouter } from "next/navigation"
import { useState, useRef, useEffect } from "react"
import {
  ArrowLeft,
  ImageIcon,
  Share2,
  Plus,
  Search,
  ChevronDown,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  FileText,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useFunnel, type FunnelElement, type FunnelConnection } from "@/lib/contexts/funnel-context"
import { CanvasElement } from "@/components/funnel/canvas-element"
import { CustomElementModal } from "@/components/funnel/custom-element-modal"
import { Sidebar } from "@/components/dashboard/sidebar"
import * as LucideIcons from "lucide-react"

const PAGE_ELEMENTS = [
  { name: "Página de Captura", icon: "FileText", color: "#3b82f6" },
  { name: "Página de Vendas", icon: "FileText", color: "#10b981" },
  { name: "Página de Obrigado", icon: "FileText", color: "#f59e0b" },
  { name: "Página de Checkout", icon: "FileText", color: "#8b5cf6" },
  { name: "Página de Upsell", icon: "FileText", color: "#ec4899" },
  { name: "Página de Downsell", icon: "FileText", color: "#ef4444" },
]

export default function FunnelCanvasPage() {
  const params = useParams()
  const router = useRouter()
  const funnelId = params.id as string
  const { getFunnel, updateFunnel, customElements, addCustomElement, deleteCustomElement } = useFunnel()
  const funnel = getFunnel(funnelId)

  const [elements, setElements] = useState<FunnelElement[]>(funnel?.elements || [])
  const [connections, setConnections] = useState<FunnelConnection[]>(funnel?.connections || [])
  const [funnelName, setFunnelName] = useState(funnel?.name || "Novo Funil")
  const [isEditingName, setIsEditingName] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [showCustomModal, setShowCustomModal] = useState(false)
  const [customElementsExpanded, setCustomElementsExpanded] = useState(true)
  const [pagesExpanded, setPagesExpanded] = useState(true)
  const [zoom, setZoom] = useState(1)

  const [connectingFrom, setConnectingFrom] = useState<{ elementId: string; handle: "top" | "bottom" } | null>(null)
  const [tempConnectionPos, setTempConnectionPos] = useState<{ x: number; y: number } | null>(null)
  const [isPanning, setIsPanning] = useState(false)
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 })
  const [panStart, setPanStart] = useState({ x: 0, y: 0 })
  const [draggedFromSidebar, setDraggedFromSidebar] = useState<{ name: string; icon: string; color: string } | null>(
    null,
  )
  const [previewPosition, setPreviewPosition] = useState<{ x: number; y: number } | null>(null)

  const canvasRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (funnel) {
      setElements(funnel.elements)
      setConnections(funnel.connections)
      setFunnelName(funnel.name)
    }
  }, [funnel])

  const handleSave = () => {
    updateFunnel(funnelId, {
      name: funnelName,
      elements,
      connections,
    })
    alert("Funil salvo com sucesso!")
  }

  const handleDragStartFromSidebar = (template: { name: string; icon: string; color: string }, e: React.MouseEvent) => {
    e.preventDefault()
    setDraggedFromSidebar(template)

    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      setPreviewPosition({
        x: (e.clientX - rect.left - panOffset.x) / zoom,
        y: (e.clientY - rect.top - panOffset.y) / zoom,
      })
    }
  }

  const handleDropOnCanvas = (e: React.MouseEvent) => {
    if (!draggedFromSidebar || !canvasRef.current || !previewPosition) return

    const newElement: FunnelElement = {
      id: `e-${Date.now()}`,
      name: draggedFromSidebar.name,
      type: customElements.some((ce) => ce.name === draggedFromSidebar.name) ? "custom" : "page",
      icon: draggedFromSidebar.icon,
      color: draggedFromSidebar.color,
      position: { x: previewPosition.x - 100, y: previewPosition.y - 60 }, // Center the element
    }
    setElements([...elements, newElement])
    setDraggedFromSidebar(null)
    setPreviewPosition(null)
  }

  const handleElementDrag = (elementId: string, newPosition: { x: number; y: number }) => {
    setElements(elements.map((el) => (el.id === elementId ? { ...el, position: newPosition } : el)))
  }

  const handleDeleteElement = (elementId: string) => {
    setElements(elements.filter((el) => el.id !== elementId))
    setConnections(connections.filter((conn) => conn.from !== elementId && conn.to !== elementId))
  }

  const handleConnectionHandleClick = (elementId: string, handle: "top" | "bottom", e: React.MouseEvent) => {
    e.stopPropagation()

    if (handle === "bottom") {
      // Clicking on bottom circle
      if (connectingFrom === null) {
        // Start connection from bottom circle
        setConnectingFrom({ elementId, handle })
      } else if (connectingFrom.elementId === elementId) {
        // Cancel connection (clicked same element)
        setConnectingFrom(null)
        setTempConnectionPos(null)
      }
    } else if (handle === "top") {
      // Clicking on top square
      if (connectingFrom !== null && connectingFrom.elementId !== elementId) {
        // Complete connection to top square
        const newConnection: FunnelConnection = {
          id: `c-${Date.now()}`,
          from: connectingFrom.elementId,
          to: elementId,
        }
        setConnections([...connections, newConnection])
        setConnectingFrom(null)
        setTempConnectionPos(null)
      }
      // If no connection in progress or clicking same element, do nothing
    }
  }

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      const x = (e.clientX - rect.left - panOffset.x) / zoom
      const y = (e.clientY - rect.top - panOffset.y) / zoom

      if (draggedFromSidebar) {
        setPreviewPosition({ x, y })
      }

      if (connectingFrom) {
        setTempConnectionPos({ x, y })
      }
    }
  }

  const handleCanvasClick = (e: React.MouseEvent) => {
    // Cancel connection if clicking on empty canvas
    if (connectingFrom && e.target === canvasRef.current) {
      setConnectingFrom(null)
      setTempConnectionPos(null)
    }
  }

  const handleDeleteConnection = (connectionId: string) => {
    setConnections(connections.filter((conn) => conn.id !== connectionId))
  }

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1) {
      // Middle mouse button
      e.preventDefault()
      setIsPanning(true)
      setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y })
      if (canvasRef.current) {
        canvasRef.current.style.cursor = "grabbing"
      }
    }
  }

  const handleCanvasMouseMoveForPan = (e: React.MouseEvent) => {
    if (isPanning) {
      setPanOffset({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      })
    }
  }

  const handleCanvasMouseUp = () => {
    if (isPanning) {
      setIsPanning(false)
      if (canvasRef.current) {
        canvasRef.current.style.cursor = "default"
      }
    }
  }

  const handleCreateCustomElement = (element: { name: string; icon: string; color: string }) => {
    addCustomElement(element)
    setShowCustomModal(false)
  }

  const handleZoomIn = () => setZoom(Math.min(zoom + 0.1, 2))
  const handleZoomOut = () => setZoom(Math.max(zoom - 0.1, 0.5))
  const handleZoomFit = () => setZoom(1)

  const filteredCustomElements = customElements.filter((el) => el.name.toLowerCase().includes(searchTerm.toLowerCase()))
  const filteredPageElements = PAGE_ELEMENTS.filter((el) => el.name.toLowerCase().includes(searchTerm.toLowerCase()))

  if (!funnel) {
    return <div>Funil não encontrado</div>
  }

  const getIconComponent = (iconName: string) => {
    const IconComponent = (LucideIcons as any)[iconName]
    return IconComponent || FileText
  }

  return (
    <div className="min-h-screen bg-[var(--bg-900)] flex">
      <Sidebar />

      {/* Main Canvas Area */}
      <div className="flex-1 ml-[240px] flex flex-col">
        {/* Canvas Header */}
        <header className="h-16 bg-[var(--panel-800)] border-b border-[var(--border)] flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/funis")}
              className="p-2 hover:bg-[rgba(255,255,255,0.05)] rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[var(--text-main)]" />
            </button>

            {isEditingName ? (
              <input
                type="text"
                value={funnelName}
                onChange={(e) => setFunnelName(e.target.value)}
                onBlur={() => setIsEditingName(false)}
                onKeyDown={(e) => e.key === "Enter" && setIsEditingName(false)}
                className="text-xl font-semibold bg-transparent border-b-2 border-[var(--accent-100)] text-[var(--text-main)] outline-none px-2"
                autoFocus
              />
            ) : (
              <h1
                onClick={() => setIsEditingName(true)}
                className="text-xl font-semibold text-[var(--text-main)] cursor-pointer hover:text-[var(--accent-100)] transition-colors"
              >
                {funnelName}
              </h1>
            )}

            <span className="text-sm text-[var(--muted)]">
              {elements.length} {elements.length === 1 ? "elemento" : "elementos"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-[rgba(255,255,255,0.05)] rounded-lg transition-colors">
              <ImageIcon className="w-5 h-5 text-[var(--muted)]" />
            </button>
            <button className="p-2 hover:bg-[rgba(255,255,255,0.05)] rounded-lg transition-colors">
              <Share2 className="w-5 h-5 text-[var(--muted)]" />
            </button>
            <Button
              onClick={handleSave}
              className="px-4 py-2 rounded-lg font-medium text-sm"
              style={{
                background: "linear-gradient(90deg, #FBCFA8, #FEF2E8)",
                color: "var(--bg-900)",
              }}
            >
              Salvar
            </Button>
          </div>
        </header>

        <div className="flex-1 flex">
          {/* Left Sidebar - Elements */}
          <aside className="w-80 bg-[var(--panel-800)] border-r border-[var(--border)] flex flex-col">
            <div className="p-4 border-b border-[var(--border)]">
              <h2 className="text-sm font-semibold text-[var(--text-main)] mb-3">Elementos do Funil</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
                <Input
                  placeholder="Buscar elementos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 bg-[var(--bg-900)] border-[var(--border)] text-[var(--text-main)]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Custom Elements Section */}
              <div>
                <button
                  onClick={() => setCustomElementsExpanded(!customElementsExpanded)}
                  className="flex items-center justify-between w-full mb-2 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider hover:text-[var(--text-main)] transition-colors"
                >
                  <span>Elementos Personalizados</span>
                  {customElementsExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>

                {customElementsExpanded && (
                  <div className="space-y-2">
                    <button
                      onClick={() => setShowCustomModal(true)}
                      className="w-full flex items-center gap-2 p-3 rounded-lg border-2 border-dashed border-[var(--border)] hover:border-[var(--accent-100)]/40 transition-colors text-[var(--muted)] hover:text-[var(--text-main)]"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="text-sm">Criar Novo Elemento</span>
                    </button>

                    {filteredCustomElements.map((element, idx) => {
                      const IconComponent = getIconComponent(element.icon)
                      return (
                        <div key={idx} className="relative group">
                          <button
                            className="w-full flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-900)] hover:bg-[rgba(255,255,255,0.05)] transition-colors border border-[var(--border)] cursor-grab active:cursor-grabbing"
                            onMouseDown={(e) => handleDragStartFromSidebar(element, e)}
                          >
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center"
                              style={{ backgroundColor: `${element.color}20` }}
                            >
                              <IconComponent className="w-4 h-4" style={{ color: element.color }} />
                            </div>
                            <span className="text-sm text-[var(--text-main)]">{element.name}</span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              deleteCustomElement(element.name)
                            }}
                            className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                          >
                            <X className="w-3 h-3 text-white" />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              <div>
                <button
                  onClick={() => setPagesExpanded(!pagesExpanded)}
                  className="flex items-center justify-between w-full mb-2 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider hover:text-[var(--text-main)] transition-colors"
                >
                  <span>ELEMENTOS</span>
                  {pagesExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>

                {pagesExpanded && (
                  <div className="space-y-2">
                    {filteredPageElements.map((element, idx) => {
                      const IconComponent = getIconComponent(element.icon)
                      return (
                        <button
                          key={idx}
                          onMouseDown={(e) => handleDragStartFromSidebar(element, e)}
                          className="w-full flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-900)] hover:bg-[rgba(255,255,255,0.05)] transition-colors border border-[var(--border)] cursor-grab active:cursor-grabbing"
                        >
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${element.color}20` }}
                          >
                            <IconComponent className="w-4 h-4" style={{ color: element.color }} />
                          </div>
                          <span className="text-sm text-[var(--text-main)]">{element.name}</span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Canvas Area */}
          <div
            className="flex-1 relative overflow-hidden bg-[var(--bg-900)]"
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={(e) => {
              handleCanvasMouseMoveForPan(e)
              handleCanvasMouseMove(e)
            }}
            onMouseUp={(e) => {
              handleCanvasMouseUp()
              if (draggedFromSidebar) {
                handleDropOnCanvas(e)
              }
            }}
            onClick={handleCanvasClick}
          >
            <div
              ref={canvasRef}
              className="w-full h-full relative"
              style={{
                backgroundImage: `radial-gradient(circle, rgba(251, 207, 168, 0.05) 1px, transparent 1px)`,
                backgroundSize: "30px 30px",
                cursor: isPanning ? "grabbing" : "default",
              }}
            >
              <div
                style={{
                  transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
                  transformOrigin: "top left",
                  width: "100%",
                  height: "100%",
                }}
              >
                {/* Render Connections */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
                  {connections.map((conn) => {
                    const fromEl = elements.find((el) => el.id === conn.from)
                    const toEl = elements.find((el) => el.id === conn.to)
                    if (!fromEl || !toEl) return null

                    const fromX = fromEl.position.x + 100 // Center X of element (200px width / 2)
                    const fromY = fromEl.position.y + 78 // Bottom circle center Y (element height 72px + offset 2px + radius 4px)
                    const toX = toEl.position.x + 100 // Center X of target element
                    const toY = toEl.position.y // Top square Y

                    const midY = (fromY + toY) / 2

                    return (
                      <g key={conn.id}>
                        <path
                          d={`M ${fromX} ${fromY} C ${fromX} ${midY}, ${toX} ${midY}, ${toX} ${toY}`}
                          stroke="var(--accent-100)"
                          strokeWidth="2"
                          fill="none"
                          className="pointer-events-auto cursor-pointer hover:stroke-red-500 transition-colors"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteConnection(conn.id)
                          }}
                        />
                      </g>
                    )
                  })}

                  {connectingFrom &&
                    tempConnectionPos &&
                    (() => {
                      const fromEl = elements.find((el) => el.id === connectingFrom.elementId)
                      if (!fromEl) return null

                      const fromX = fromEl.position.x + 100 // Center X (element is 200px wide)
                      const fromY = fromEl.position.y + 78 // Bottom circle center Y (element height 72px + offset 2px + radius 4px)

                      const toX = tempConnectionPos.x
                      const toY = tempConnectionPos.y
                      const midY = (fromY + toY) / 2

                      return (
                        <path
                          d={`M ${fromX} ${fromY} C ${fromX} ${midY}, ${toX} ${midY}, ${toX} ${toY}`}
                          stroke="var(--accent-100)"
                          strokeWidth="2"
                          strokeDasharray="5,5"
                          fill="none"
                        />
                      )
                    })()}
                </svg>

                {/* Render Elements */}
                {elements.map((element) => (
                  <CanvasElement
                    key={element.id}
                    element={element}
                    onDrag={handleElementDrag}
                    onDelete={handleDeleteElement}
                    onConnectionHandleClick={handleConnectionHandleClick}
                    isConnecting={connectingFrom?.elementId === element.id}
                    zoom={zoom}
                  />
                ))}

                {draggedFromSidebar &&
                  previewPosition &&
                  (() => {
                    const IconComponent = getIconComponent(draggedFromSidebar.icon)
                    return (
                      <div
                        className="absolute pointer-events-none"
                        style={{
                          left: previewPosition.x - 100,
                          top: previewPosition.y - 60,
                          opacity: 0.5,
                          zIndex: 100,
                        }}
                      >
                        <div className="w-[200px] bg-[var(--panel-800)] border border-[var(--accent-100)] rounded-lg p-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-lg flex items-center justify-center"
                              style={{ backgroundColor: `${draggedFromSidebar.color}20` }}
                            >
                              <IconComponent className="w-5 h-5" style={{ color: draggedFromSidebar.color }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-[var(--text-main)] truncate">
                                {draggedFromSidebar.name}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })()}
              </div>
            </div>

            {/* Zoom Controls */}
            <div className="absolute bottom-6 left-6 flex items-center gap-2 bg-[var(--panel-800)] border border-[var(--border)] rounded-lg p-2">
              <button
                onClick={handleZoomOut}
                className="p-2 hover:bg-[rgba(255,255,255,0.05)] rounded transition-colors"
              >
                <ZoomOut className="w-4 h-4 text-[var(--text-main)]" />
              </button>
              <span className="text-sm text-[var(--text-main)] min-w-[3rem] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={handleZoomIn}
                className="p-2 hover:bg-[rgba(255,255,255,0.05)] rounded transition-colors"
              >
                <ZoomIn className="w-4 h-4 text-[var(--text-main)]" />
              </button>
              <button
                onClick={handleZoomFit}
                className="p-2 hover:bg-[rgba(255,255,255,0.05)] rounded transition-colors"
              >
                <Maximize2 className="w-4 h-4 text-[var(--text-main)]" />
              </button>
              <div className="w-px h-6 bg-[var(--border)]" />
              <button className="p-2 hover:bg-[rgba(255,255,255,0.05)] rounded transition-colors">
                <Download className="w-4 h-4 text-[var(--text-main)]" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Element Modal */}
      {showCustomModal && (
        <CustomElementModal onClose={() => setShowCustomModal(false)} onCreate={handleCreateCustomElement} />
      )}
    </div>
  )
}
