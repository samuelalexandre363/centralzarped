"use client"

import { useState, useRef, useCallback } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Topbar } from "@/components/dashboard/topbar"
import {
  Video,
  Upload,
  Download,
  Loader2,
  AlertCircle,
  Palette,
  Type,
  ImageIcon,
  Sparkles,
  X,
} from "lucide-react"

type ProcessingStep = "idle" | "downloading" | "detecting" | "cropping" | "composing" | "done" | "error"

const STEP_LABELS: Record<ProcessingStep, string> = {
  idle: "",
  downloading: "Baixando vídeo do Instagram...",
  detecting: "Detectando área do vídeo...",
  cropping: "Recortando vídeo...",
  composing: "Montando vídeo final...",
  done: "Concluído!",
  error: "Erro no processamento",
}

const STEP_PROGRESS: Record<ProcessingStep, number> = {
  idle: 0,
  downloading: 15,
  detecting: 40,
  cropping: 60,
  composing: 80,
  done: 100,
  error: 0,
}

const PRESET_BG_COLORS = [
  { name: "Azul Claro", value: "#E8F4F8" },
  { name: "Branco", value: "#FFFFFF" },
  { name: "Cinza Claro", value: "#F0F0F0" },
  { name: "Bege", value: "#FFF8F0" },
  { name: "Verde Menta", value: "#E8F8F0" },
  { name: "Lavanda", value: "#F0E8F8" },
  { name: "Rosa Claro", value: "#F8E8F0" },
  { name: "Amarelo Claro", value: "#F8F4E0" },
  { name: "Escuro", value: "#1A1A2E" },
  { name: "Preto", value: "#000000" },
]

export default function ReelsEditorPage() {
  const [url, setUrl] = useState("")
  const [topText, setTopText] = useState("")
  const [bottomText, setBottomText] = useState("")
  const [bgColor, setBgColor] = useState("#E8F4F8")
  const [textColor, setTextColor] = useState("#1a1a1a")
  const [topFontSize, setTopFontSize] = useState(42)
  const [bottomFontSize, setBottomFontSize] = useState(32)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [step, setStep] = useState<ProcessingStep>("idle")
  const [error, setError] = useState("")
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleLogoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setLogoFile(file)
      const reader = new FileReader()
      reader.onload = () => setLogoPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }, [])

  const removeLogo = useCallback(() => {
    setLogoFile(null)
    setLogoPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }, [])

  // Auto-detect if text color should be light for dark backgrounds
  const isColorDark = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    return (r * 299 + g * 587 + b * 114) / 1000 < 128
  }

  const handleBgColorChange = (color: string) => {
    setBgColor(color)
    // Auto-switch text color based on background brightness
    setTextColor(isColorDark(color) ? "#FFFFFF" : "#1a1a1a")
  }

  const handleProcess = async () => {
    if (!url.trim()) {
      setError("Cole o link do Reels do Instagram")
      return
    }

    setIsProcessing(true)
    setError("")
    setVideoUrl(null)
    setStep("downloading")

    try {
      const formData = new FormData()
      formData.append("url", url.trim())
      formData.append("top_text", topText)
      formData.append("bottom_text", bottomText)
      formData.append("bg_color", bgColor)
      formData.append("text_color", textColor)
      formData.append("top_font_size", topFontSize.toString())
      formData.append("bottom_font_size", bottomFontSize.toString())
      if (logoFile) {
        formData.append("logo", logoFile)
      }

      // Simulate progress steps while waiting
      const progressInterval = setInterval(() => {
        setStep((prev) => {
          if (prev === "downloading") return "detecting"
          if (prev === "detecting") return "cropping"
          if (prev === "cropping") return "composing"
          return prev
        })
      }, 8000)

      const response = await fetch("/api/reels/process", {
        method: "POST",
        body: formData,
      })

      clearInterval(progressInterval)

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.error || `Erro ${response.status}: Falha no processamento`)
      }

      // Create blob URL from response
      const blob = await response.blob()
      const blobUrl = URL.createObjectURL(blob)
      setVideoUrl(blobUrl)
      setStep("done")
    } catch (err) {
      setStep("error")
      setError(err instanceof Error ? err.message : "Erro desconhecido")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDownload = () => {
    if (videoUrl) {
      const a = document.createElement("a")
      a.href = videoUrl
      a.download = "reel_editado.mp4"
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    }
  }

  const handleReset = () => {
    setStep("idle")
    setError("")
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl)
      setVideoUrl(null)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-900)]">
      <Sidebar />
      <Topbar onNewLead={() => {}} />

      <main className="ml-[240px] mt-16 p-6">
        <div className="max-w-[1200px] mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-[rgba(251,207,168,0.1)] flex items-center justify-center">
                <Video className="w-5 h-5 text-[var(--accent-100)]" />
              </div>
              <h1 className="text-2xl font-semibold text-[var(--text-main)]">
                Editor de Reels
              </h1>
            </div>
            <p className="text-[var(--muted)] text-sm ml-[52px]">
              Cole o link de um Reels do Instagram, personalize o layout e gere um novo vídeo com sua marca.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Settings */}
            <div className="space-y-5">
              {/* URL Input */}
              <div className="bg-[var(--panel-800)] rounded-xl p-5 border border-[var(--border)]">
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-main)] mb-3">
                  <Video className="w-4 h-4 text-[var(--accent-100)]" />
                  Link do Reels
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.instagram.com/reel/..."
                  className="w-full px-4 py-3 bg-[rgba(255,255,255,0.04)] border border-[var(--border)] rounded-lg text-[var(--text-main)] placeholder:text-[rgba(247,245,243,0.3)] focus:outline-none focus:border-[var(--accent-100)] transition-colors text-sm"
                  disabled={isProcessing}
                />
              </div>

              {/* Logo Upload */}
              <div className="bg-[var(--panel-800)] rounded-xl p-5 border border-[var(--border)]">
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-main)] mb-3">
                  <ImageIcon className="w-4 h-4 text-[var(--accent-100)]" />
                  Logo (opcional)
                </label>
                {logoPreview ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="h-12 rounded-lg object-contain bg-white/5 px-3 py-1"
                    />
                    <button
                      onClick={removeLogo}
                      className="p-1.5 rounded-lg hover:bg-[rgba(255,255,255,0.06)] transition-colors"
                      disabled={isProcessing}
                    >
                      <X className="w-4 h-4 text-[var(--muted)]" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full px-4 py-3 border border-dashed border-[var(--border)] rounded-lg text-[var(--muted)] hover:border-[var(--accent-100)] hover:text-[var(--accent-100)] transition-colors text-sm flex items-center justify-center gap-2"
                    disabled={isProcessing}
                  >
                    <Upload className="w-4 h-4" />
                    Enviar logo
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </div>

              {/* Top Text */}
              <div className="bg-[var(--panel-800)] rounded-xl p-5 border border-[var(--border)]">
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-main)] mb-3">
                  <Type className="w-4 h-4 text-[var(--accent-100)]" />
                  Texto Superior
                </label>
                <textarea
                  value={topText}
                  onChange={(e) => setTopText(e.target.value)}
                  placeholder="Ex: E esse homem que tentou lutar contra 10 robôs..."
                  rows={3}
                  className="w-full px-4 py-3 bg-[rgba(255,255,255,0.04)] border border-[var(--border)] rounded-lg text-[var(--text-main)] placeholder:text-[rgba(247,245,243,0.3)] focus:outline-none focus:border-[var(--accent-100)] transition-colors text-sm resize-none"
                  disabled={isProcessing}
                />
                <div className="flex items-center gap-3 mt-3">
                  <span className="text-xs text-[var(--muted)]">Tamanho:</span>
                  <input
                    type="range"
                    min="24"
                    max="64"
                    value={topFontSize}
                    onChange={(e) => setTopFontSize(Number(e.target.value))}
                    className="flex-1 accent-[var(--accent-100)]"
                    disabled={isProcessing}
                  />
                  <span className="text-xs text-[var(--accent-100)] w-8 text-right">{topFontSize}</span>
                </div>
              </div>

              {/* Bottom Text */}
              <div className="bg-[var(--panel-800)] rounded-xl p-5 border border-[var(--border)]">
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-main)] mb-3">
                  <Type className="w-4 h-4 text-[var(--accent-100)]" />
                  Texto Inferior
                </label>
                <textarea
                  value={bottomText}
                  onChange={(e) => setBottomText(e.target.value)}
                  placeholder="Ex: Clique em seguir para aprender como automatizar..."
                  rows={2}
                  className="w-full px-4 py-3 bg-[rgba(255,255,255,0.04)] border border-[var(--border)] rounded-lg text-[var(--text-main)] placeholder:text-[rgba(247,245,243,0.3)] focus:outline-none focus:border-[var(--accent-100)] transition-colors text-sm resize-none"
                  disabled={isProcessing}
                />
                <div className="flex items-center gap-3 mt-3">
                  <span className="text-xs text-[var(--muted)]">Tamanho:</span>
                  <input
                    type="range"
                    min="18"
                    max="48"
                    value={bottomFontSize}
                    onChange={(e) => setBottomFontSize(Number(e.target.value))}
                    className="flex-1 accent-[var(--accent-100)]"
                    disabled={isProcessing}
                  />
                  <span className="text-xs text-[var(--accent-100)] w-8 text-right">{bottomFontSize}</span>
                </div>
              </div>

              {/* Colors */}
              <div className="bg-[var(--panel-800)] rounded-xl p-5 border border-[var(--border)]">
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-main)] mb-3">
                  <Palette className="w-4 h-4 text-[var(--accent-100)]" />
                  Cores
                </label>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-[var(--muted)] mb-2 block">Fundo</span>
                    <div className="flex flex-wrap gap-2">
                      {PRESET_BG_COLORS.map((c) => (
                        <button
                          key={c.value}
                          onClick={() => handleBgColorChange(c.value)}
                          className="group relative"
                          title={c.name}
                          disabled={isProcessing}
                        >
                          <div
                            className="w-8 h-8 rounded-lg border-2 transition-all"
                            style={{
                              backgroundColor: c.value,
                              borderColor: bgColor === c.value ? "var(--accent-100)" : "transparent",
                            }}
                          />
                        </button>
                      ))}
                      <label className="w-8 h-8 rounded-lg border border-dashed border-[var(--border)] flex items-center justify-center cursor-pointer hover:border-[var(--accent-100)] transition-colors">
                        <span className="text-xs text-[var(--muted)]">+</span>
                        <input
                          type="color"
                          value={bgColor}
                          onChange={(e) => handleBgColorChange(e.target.value)}
                          className="sr-only"
                          disabled={isProcessing}
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs text-[var(--muted)] mb-2 block">Texto</span>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setTextColor("#1a1a1a")}
                        className="w-8 h-8 rounded-lg bg-[#1a1a1a] border-2 transition-all"
                        style={{ borderColor: textColor === "#1a1a1a" ? "var(--accent-100)" : "transparent" }}
                        disabled={isProcessing}
                      />
                      <button
                        onClick={() => setTextColor("#FFFFFF")}
                        className="w-8 h-8 rounded-lg bg-white border-2 transition-all"
                        style={{ borderColor: textColor === "#FFFFFF" ? "var(--accent-100)" : "transparent" }}
                        disabled={isProcessing}
                      />
                      <label className="w-8 h-8 rounded-lg border border-dashed border-[var(--border)] flex items-center justify-center cursor-pointer hover:border-[var(--accent-100)] transition-colors">
                        <span className="text-xs text-[var(--muted)]">+</span>
                        <input
                          type="color"
                          value={textColor}
                          onChange={(e) => setTextColor(e.target.value)}
                          className="sr-only"
                          disabled={isProcessing}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Preview & Actions */}
            <div className="space-y-5">
              {/* Preview Card */}
              <div className="bg-[var(--panel-800)] rounded-xl p-5 border border-[var(--border)]">
                <h3 className="text-sm font-medium text-[var(--text-main)] mb-4">Pré-visualização do Layout</h3>

                {/* Mini preview of the layout */}
                <div
                  className="w-full aspect-[9/16] rounded-lg overflow-hidden relative mx-auto max-w-[280px]"
                  style={{ backgroundColor: bgColor }}
                >
                  {/* Logo area */}
                  <div className="flex justify-center pt-4">
                    {logoPreview ? (
                      <img src={logoPreview} alt="Logo" className="h-6 object-contain" />
                    ) : (
                      <div className="w-16 h-6 rounded bg-black/10 flex items-center justify-center">
                        <span className="text-[8px]" style={{ color: textColor, opacity: 0.5 }}>LOGO</span>
                      </div>
                    )}
                  </div>

                  {/* Top text area */}
                  <div className="px-3 pt-2">
                    {topText ? (
                      <p
                        className="text-[9px] font-bold text-center leading-tight"
                        style={{ color: textColor }}
                      >
                        {topText.length > 80 ? topText.slice(0, 80) + "..." : topText}
                      </p>
                    ) : (
                      <div className="space-y-1">
                        <div className="h-2 rounded bg-black/10 mx-4" />
                        <div className="h-2 rounded bg-black/10 mx-8" />
                      </div>
                    )}
                  </div>

                  {/* Video area placeholder */}
                  <div className="absolute left-3 right-3 top-[30%] bottom-[22%] rounded-md bg-black/20 flex items-center justify-center border border-black/10">
                    <Video className="w-8 h-8" style={{ color: textColor, opacity: 0.3 }} />
                  </div>

                  {/* Bottom text area */}
                  <div className="absolute bottom-3 left-3 right-3">
                    {bottomText ? (
                      <p
                        className="text-[8px] text-center leading-tight"
                        style={{ color: textColor }}
                      >
                        {bottomText.length > 60 ? bottomText.slice(0, 60) + "..." : bottomText}
                      </p>
                    ) : (
                      <div className="space-y-1">
                        <div className="h-1.5 rounded bg-black/10 mx-6" />
                        <div className="h-1.5 rounded bg-black/10 mx-10" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Processing Status */}
              {step !== "idle" && (
                <div className="bg-[var(--panel-800)] rounded-xl p-5 border border-[var(--border)]">
                  <div className="space-y-3">
                    {/* Progress bar */}
                    <div className="w-full h-2 bg-[rgba(255,255,255,0.06)] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{
                          width: `${STEP_PROGRESS[step]}%`,
                          background: step === "error"
                            ? "var(--destructive)"
                            : step === "done"
                            ? "#22c55e"
                            : "linear-gradient(90deg, var(--accent-100), var(--accent-50))",
                        }}
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      {isProcessing && (
                        <Loader2 className="w-4 h-4 text-[var(--accent-100)] animate-spin" />
                      )}
                      {step === "error" && (
                        <AlertCircle className="w-4 h-4 text-[var(--destructive)]" />
                      )}
                      {step === "done" && (
                        <Sparkles className="w-4 h-4 text-green-400" />
                      )}
                      <span
                        className="text-sm"
                        style={{
                          color: step === "error"
                            ? "var(--destructive)"
                            : step === "done"
                            ? "#22c55e"
                            : "var(--text-main)",
                        }}
                      >
                        {STEP_LABELS[step]}
                      </span>
                    </div>

                    {error && (
                      <p className="text-xs text-[var(--destructive)] bg-[rgba(239,68,68,0.08)] rounded-lg px-3 py-2">
                        {error}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Result Video */}
              {videoUrl && (
                <div className="bg-[var(--panel-800)] rounded-xl p-5 border border-[var(--border)]">
                  <h3 className="text-sm font-medium text-[var(--text-main)] mb-3">Resultado</h3>
                  <video
                    src={videoUrl}
                    controls
                    className="w-full rounded-lg max-h-[500px] bg-black"
                  />
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={handleDownload}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all"
                      style={{
                        background: "linear-gradient(135deg, var(--accent-100), var(--accent-50))",
                        color: "var(--bg-900)",
                      }}
                    >
                      <Download className="w-4 h-4" />
                      Baixar Vídeo
                    </button>
                    <button
                      onClick={handleReset}
                      className="px-4 py-3 rounded-lg text-sm font-medium text-[var(--text-main)] bg-[rgba(255,255,255,0.04)] border border-[var(--border)] hover:bg-[rgba(255,255,255,0.08)] transition-colors"
                    >
                      Novo
                    </button>
                  </div>
                </div>
              )}

              {/* Process Button */}
              <button
                onClick={handleProcess}
                disabled={isProcessing || !url.trim()}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: isProcessing
                    ? "rgba(251,207,168,0.15)"
                    : "linear-gradient(135deg, var(--accent-100), var(--accent-50))",
                  color: isProcessing ? "var(--accent-100)" : "var(--bg-900)",
                }}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Processar Reels
                  </>
                )}
              </button>

              {/* Info box */}
              <div className="bg-[rgba(251,207,168,0.04)] rounded-xl p-4 border border-[rgba(251,207,168,0.1)]">
                <h4 className="text-xs font-medium text-[var(--accent-100)] mb-2">Como funciona</h4>
                <ol className="text-xs text-[var(--muted)] space-y-1.5 list-decimal list-inside">
                  <li>Cole o link de um Reels do Instagram</li>
                  <li>O sistema baixa o vídeo automaticamente</li>
                  <li>Detecta e recorta apenas a área do vídeo real</li>
                  <li>Monta um novo vídeo com sua logo, textos e cores</li>
                  <li>Baixe o vídeo pronto para postar</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
