"use client"

import { usePathname, useRouter } from "next/navigation"
import { Home, Filter, CheckSquare, Video } from "lucide-react"
import { cn } from "@/lib/utils"

interface SidebarProps {
  className?: string
}

const menuItems = [
  { icon: Home, label: "Dashboard", href: "/" },
  { icon: Filter, label: "Funis", href: "/funis" },
  { icon: CheckSquare, label: "Lista de Tarefas", href: "/tarefas" },
  { icon: Video, label: "Editor de Reels", href: "/reels-editor" },
]

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen bg-[var(--bg-900)] border-r border-[var(--border)] transition-all duration-[var(--transition-med)] z-50 w-[240px]",
        className,
      )}
    >
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="h-16 flex items-center justify-center border-b border-[var(--border)]">
          <div className="text-[var(--accent-100)] font-semibold text-xl">Dashboard</div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 py-4">
          <ul className="space-y-1 px-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")

              return (
                <li key={item.href}>
                  <button
                    onClick={() => router.push(item.href)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-[var(--transition-med)] relative group",
                      "hover:translate-x-1.5 hover:bg-[rgba(255,255,255,0.02)]",
                      isActive && "bg-[rgba(251,207,168,0.06)]",
                    )}
                    aria-label={item.label}
                  >
                    {/* Active Indicator */}
                    {isActive && (
                      <div
                        className="absolute left-0 top-0 bottom-0 w-1 rounded-r"
                        style={{
                          background: "linear-gradient(90deg, #FBCFA8, #FEF2E8)",
                        }}
                      />
                    )}

                    <Icon
                      className={cn(
                        "w-5 h-5 transition-colors",
                        isActive ? "text-[var(--accent-100)]" : "text-[var(--text-main)]",
                      )}
                      strokeWidth={1.8}
                    />

                    <span
                      className={cn(
                        "text-sm font-medium transition-colors",
                        isActive ? "text-[var(--accent-100)]" : "text-[var(--text-main)]",
                      )}
                    >
                      {item.label}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </aside>
  )
}
