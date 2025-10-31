"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface EditGoalModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (month: number, year: number, goal: number) => void
  currentGoal: number
}

export function EditGoalModal({ open, onOpenChange, onSave, currentGoal }: EditGoalModalProps) {
  const currentDate = new Date()
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth())
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear())
  const [goalValue, setGoalValue] = useState(currentGoal.toString())

  const months = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ]

  const years = Array.from({ length: 6 }, (_, i) => 2025 + i)

  const handleSave = () => {
    const goal = Number.parseFloat(goalValue)
    if (!isNaN(goal) && goal > 0) {
      onSave(selectedMonth, selectedYear, goal)
      onOpenChange(false)
    }
  }

  const handleCancel = () => {
    setGoalValue(currentGoal.toString())
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[var(--panel-800)] border-[var(--border)] text-[var(--text-main)]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Editar Meta Mensal</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="month" className="text-sm text-[var(--muted)]">
              Mês
            </Label>
            <Select
              value={selectedMonth.toString()}
              onValueChange={(value) => setSelectedMonth(Number.parseInt(value))}
            >
              <SelectTrigger className="bg-[var(--bg-900)] border-[var(--border)] text-[var(--text-main)]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[var(--panel-800)] border-[var(--border)]">
                {months.map((month, index) => (
                  <SelectItem key={index} value={index.toString()} className="text-[var(--text-main)]">
                    {month}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="year" className="text-sm text-[var(--muted)]">
              Ano
            </Label>
            <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(Number.parseInt(value))}>
              <SelectTrigger className="bg-[var(--bg-900)] border-[var(--border)] text-[var(--text-main)]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[var(--panel-800)] border-[var(--border)]">
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()} className="text-[var(--text-main)]">
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="goal" className="text-sm text-[var(--muted)]">
              Valor da Meta (R$)
            </Label>
            <Input
              id="goal"
              type="number"
              value={goalValue}
              onChange={(e) => setGoalValue(e.target.value)}
              className="bg-[var(--bg-900)] border-[var(--border)] text-[var(--text-main)]"
              placeholder="20000"
            />
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="bg-transparent border-[var(--border)] text-[var(--text-main)] hover:bg-[var(--bg-900)]"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            className="bg-[var(--accent-100)] text-[var(--bg-900)] hover:bg-[var(--accent-200)]"
          >
            Confirmar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
