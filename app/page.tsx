"use client"

import { Sidebar } from "@/components/dashboard/sidebar"
import { Topbar } from "@/components/dashboard/topbar"
import { KpiCard } from "@/components/dashboard/kpi-card"
import { LeadsChart } from "@/components/dashboard/leads-chart"
import { ProjectionCard } from "@/components/dashboard/projection-card"
import { GoalSummary } from "@/components/dashboard/goal-summary"
import { LeadsTable } from "@/components/dashboard/leads-table"
import { NewLeadModal } from "@/components/dashboard/new-lead-modal"
import { EditGoalModal } from "@/components/dashboard/edit-goal-modal"
import { TrendingUp, Users, Target, DollarSign } from "lucide-react"
import { useState, useMemo } from "react"
import { useDashboard } from "@/lib/contexts/dashboard-context"
import { startOfDay, endOfDay, isWithinInterval, parseISO } from "date-fns"

export default function DashboardPage() {
  const { filteredLeads, getMonthlyGoal, setMonthlyGoal, dateRange } = useDashboard()
  const [showNewLeadModal, setShowNewLeadModal] = useState(false)
  const [showEditGoalModal, setShowEditGoalModal] = useState(false)

  const currentDate = new Date()
  const currentDay = currentDate.getDate()
  const currentMonth = currentDate.getMonth()
  const currentYear = currentDate.getFullYear()
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()

  const monthlyGoal = getMonthlyGoal(currentMonth, currentYear)

  const kpis = useMemo(() => {
    const closedLeads = filteredLeads.filter((lead) => lead.stage === "Negócio Fechado")
    const monthlyRevenue = closedLeads.reduce((sum, lead) => sum + lead.value, 0)

    const totalValue = filteredLeads.reduce((sum, lead) => sum + lead.value, 0)
    const conversionRate = filteredLeads.length > 0 ? (closedLeads.length / filteredLeads.length) * 100 : 0

    const media_diaria_real = currentDay > 0 ? monthlyRevenue / currentDay : 0

    const today = new Date()
    const todayStart = startOfDay(today)
    const todayEnd = endOfDay(today)
    const todayClosedLeads = closedLeads.filter((lead) => {
      const leadDate = parseISO(lead.date)
      return isWithinInterval(leadDate, { start: todayStart, end: todayEnd })
    })
    const faturamento_hoje = todayClosedLeads.reduce((sum, lead) => sum + lead.value, 0)

    return {
      faturamento: monthlyRevenue,
      meta: monthlyGoal,
      leadsGerados: filteredLeads.length,
      taxaConversao: conversionRate,
      media_diaria_real,
      faturamento_hoje,
    }
  }, [filteredLeads, currentDay, monthlyGoal])

  const handleSaveGoal = (month: number, year: number, goal: number) => {
    setMonthlyGoal(month, year, goal)
  }

  return (
    <div className="min-h-screen bg-[var(--bg-900)]">
      <Sidebar />
      <Topbar onNewLead={() => setShowNewLeadModal(true)} />

      <main className="ml-[240px] mt-16 p-6">
        <div className="max-w-[1600px] mx-auto">
          <h1 className="text-2xl font-semibold text-[var(--text-main)] mb-6">Dashboard Comercial</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <KpiCard
              title="Faturamento Atual"
              value={kpis.faturamento}
              format="currency"
              delta={12.5}
              deltaType="positive"
              icon={DollarSign}
              delay={0}
            />

            <KpiCard
              title="Meta Mensal"
              value={kpis.meta}
              format="currency"
              icon={Target}
              delay={40}
              onClick={() => setShowEditGoalModal(true)}
            />

            <KpiCard
              title="Leads Gerados"
              value={kpis.leadsGerados}
              delta={8.3}
              deltaType="positive"
              icon={Users}
              delay={80}
            />

            <KpiCard
              title="Taxa de Conversão"
              value={kpis.taxaConversao}
              format="percent"
              delta={-2.1}
              deltaType="negative"
              icon={TrendingUp}
              delay={120}
            />
          </div>

          {/* Projection Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2">
              <ProjectionCard
                meta_mensal={kpis.meta}
                faturamento_atual={kpis.faturamento}
                dias_no_mes={daysInMonth}
                dia_atual={currentDay}
                media_diaria_real={kpis.media_diaria_real}
                faturamento_hoje={kpis.faturamento_hoje}
              />
            </div>
            <div>
              <GoalSummary
                meta_mensal={kpis.meta}
                faturamento_atual={kpis.faturamento}
                dias_no_mes={daysInMonth}
                dia_atual={currentDay}
              />
            </div>
          </div>

          <div className="mb-6">
            <LeadsChart />
          </div>

          <div className="mb-6">
            <LeadsTable />
          </div>
        </div>
      </main>

      <NewLeadModal open={showNewLeadModal} onOpenChange={setShowNewLeadModal} />
      <EditGoalModal
        open={showEditGoalModal}
        onOpenChange={setShowEditGoalModal}
        onSave={handleSaveGoal}
        currentGoal={kpis.meta}
      />
    </div>
  )
}
