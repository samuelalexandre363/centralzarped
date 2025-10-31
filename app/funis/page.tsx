"use client"

import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/dashboard/sidebar"
import { FunnelCard } from "@/components/funnel/funnel-card"
import { CreateFunnelCard } from "@/components/funnel/create-funnel-card"
import { useFunnel } from "@/lib/contexts/funnel-context"

export default function FunnelsPage() {
  const router = useRouter()
  const { funnels, deleteFunnel, duplicateFunnel, addFunnel } = useFunnel()

  const handleCreateFunnel = () => {
    const newFunnel = {
      id: Date.now().toString(),
      name: "Novo Funil",
      elements: [],
      connections: [],
      updatedAt: new Date(),
    }
    addFunnel(newFunnel)
    router.push(`/funis/${newFunnel.id}`)
  }

  const handleEdit = (id: string) => {
    router.push(`/funis/${id}`)
  }

  const handleDuplicate = (id: string) => {
    duplicateFunnel(id)
  }

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este funil?")) {
      deleteFunnel(id)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-900)]">
      <Sidebar />
      <div className="ml-[240px]">
        <main className="p-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-[var(--text-main)] mb-2">Meus Funis</h1>
              <p className="text-[var(--muted)]">Crie e gerencie seus funis de marketing</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <CreateFunnelCard onClick={handleCreateFunnel} />
              {funnels.map((funnel) => (
                <FunnelCard
                  key={funnel.id}
                  funnel={funnel}
                  onClick={() => handleEdit(funnel.id)} // Added onClick to open funnel when clicking card
                  onEdit={() => handleEdit(funnel.id)}
                  onDuplicate={() => handleDuplicate(funnel.id)}
                  onDelete={() => handleDelete(funnel.id)}
                />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
