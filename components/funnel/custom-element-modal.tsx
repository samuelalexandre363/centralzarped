"use client"

import { useState } from "react"
import {
  X,
  MessageCircle,
  Video,
  Phone,
  Smartphone,
  Globe,
  Instagram,
  MessageSquare,
  Mail,
  Send,
  Users,
  Target,
  TrendingUp,
  ShoppingCart,
  CreditCard,
  FileText,
  Calendar,
  Play,
  Megaphone,
  BarChart,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface CustomElementModalProps {
  onClose: () => void
  onCreate: (element: { name: string; icon: string; color: string }) => void
}

const icons = [
  { name: "MessageCircle", component: MessageCircle, label: "Chat" },
  { name: "Video", component: Video, label: "Vídeo" },
  { name: "Phone", component: Phone, label: "Telefone" },
  { name: "Smartphone", component: Smartphone, label: "Mobile" },
  { name: "Globe", component: Globe, label: "Website" },
  { name: "Instagram", component: Instagram, label: "Instagram" },
  { name: "MessageSquare", component: MessageSquare, label: "WhatsApp" },
  { name: "Mail", component: Mail, label: "Email" },
  { name: "Send", component: Send, label: "Envio" },
  { name: "Users", component: Users, label: "Leads" },
  { name: "Target", component: Target, label: "Segmentação" },
  { name: "TrendingUp", component: TrendingUp, label: "Conversão" },
  { name: "ShoppingCart", component: ShoppingCart, label: "Vendas" },
  { name: "CreditCard", component: CreditCard, label: "Pagamento" },
  { name: "FileText", component: FileText, label: "Formulário" },
  { name: "Calendar", component: Calendar, label: "Agendamento" },
  { name: "Play", component: Play, label: "Webinar" },
  { name: "Megaphone", component: Megaphone, label: "Anúncios" },
  { name: "BarChart", component: BarChart, label: "Analytics" },
  { name: "Zap", component: Zap, label: "Automação" },
]

const colors = [
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#ef4444",
  "#f59e0b",
  "#10b981",
  "#14b8a6",
  "#06b6d4",
  "#6366f1",
  "#a855f7",
]

export function CustomElementModal({ onClose, onCreate }: CustomElementModalProps) {
  const [name, setName] = useState("")
  const [selectedIcon, setSelectedIcon] = useState("MessageCircle")
  const [selectedColor, setSelectedColor] = useState("#3b82f6")

  const handleSave = () => {
    if (!name.trim()) return
    onCreate({ name, icon: selectedIcon, color: selectedColor })
    setName("")
    setSelectedIcon("MessageCircle")
    setSelectedColor("#3b82f6")
  }

  const SelectedIconComponent = icons.find((i) => i.name === selectedIcon)?.component || MessageCircle

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[var(--panel-800)] border border-[var(--border)] rounded-xl shadow-[var(--elev)] w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-[var(--panel-800)] border-b border-[var(--border)] px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[var(--text-main)]">Novo Elemento Personalizado</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors"
            aria-label="Fechar"
          >
            <X className="w-5 h-5 text-[var(--muted)]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Name Input */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">Nome do Elemento</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Contato WhatsApp, Formulário Personalizado..."
              className="w-full px-4 py-2.5 bg-[var(--bg-900)] border border-[var(--border)] rounded-lg text-[var(--text-main)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-100)]/20 focus:border-[var(--accent-100)]/40 transition-all"
            />
          </div>

          {/* Icon Picker */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-3">Escolha um Ícone</label>
            <div className="grid grid-cols-5 gap-2">
              {icons.map((icon) => {
                const IconComponent = icon.component
                return (
                  <button
                    key={icon.name}
                    onClick={() => setSelectedIcon(icon.name)}
                    className={cn(
                      "p-3 rounded-lg border-2 transition-all hover:scale-105",
                      selectedIcon === icon.name
                        ? "border-[var(--accent-100)] bg-[rgba(251,207,168,0.1)]"
                        : "border-[var(--border)] bg-[var(--bg-900)] hover:border-[var(--accent-100)]/40",
                    )}
                    title={icon.label}
                  >
                    <IconComponent
                      className={cn(
                        "w-5 h-5 mx-auto",
                        selectedIcon === icon.name ? "text-[var(--accent-100)]" : "text-[var(--muted)]",
                      )}
                    />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Color Picker */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-3">Escolha uma Cor</label>
            <div className="grid grid-cols-5 gap-2">
              {colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={cn(
                    "w-full h-12 rounded-lg border-2 transition-all hover:scale-105",
                    selectedColor === color
                      ? "border-[var(--accent-100)] ring-2 ring-[var(--accent-100)]/20"
                      : "border-transparent",
                  )}
                  style={{ backgroundColor: color }}
                  aria-label={`Cor ${color}`}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-3">Preview</label>
            <div className="bg-[var(--bg-900)] border border-[var(--border)] rounded-lg p-6 flex items-center justify-center">
              <div
                className="inline-flex items-center gap-3 px-4 py-3 rounded-lg border border-[var(--border)]"
                style={{ backgroundColor: `${selectedColor}15` }}
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: selectedColor }}
                >
                  <SelectedIconComponent className="w-5 h-5 text-white" />
                </div>
                <span className="text-[var(--text-main)] font-medium">{name || "Nome do Elemento"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-[var(--panel-800)] border-t border-[var(--border)] px-6 py-4 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-[var(--text-main)] hover:bg-[rgba(255,255,255,0.05)] transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="px-4 py-2 rounded-lg bg-[var(--accent-100)] text-[var(--bg-900)] font-medium hover:bg-[var(--accent-50)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Criar Elemento
          </button>
        </div>
      </div>
    </div>
  )
}
