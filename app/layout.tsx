import type React from "react"
import type { Metadata } from "next"
import localFont from "next/font/local"
import { Analytics } from "@vercel/analytics/next"
import { DashboardProvider } from "@/lib/contexts/dashboard-context"
import { FunnelProvider } from "@/lib/contexts/funnel-context"
import { TasksProvider } from "@/lib/contexts/tasks-context"
import "./globals.css"

const inter = localFont({
  src: [
    { path: "../public/fonts/LiberationSans-Regular.ttf", weight: "400", style: "normal" },
    { path: "../public/fonts/LiberationSans-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-sans",
})

export const metadata: Metadata = {
  title: "Dashboard Comercial",
  description: "Dashboard comercial com tema dark/cobre",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.variable} font-sans antialiased`}>
        <DashboardProvider>
          <FunnelProvider>
            <TasksProvider>{children}</TasksProvider>
          </FunnelProvider>
        </DashboardProvider>
        <Analytics />
      </body>
    </html>
  )
}
