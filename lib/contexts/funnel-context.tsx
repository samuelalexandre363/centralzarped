"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface FunnelElement {
  id: string
  name: string
  type: "page" | "custom"
  icon: string
  color: string
  position: { x: number; y: number }
}

export interface FunnelConnection {
  id: string
  from: string
  to: string
}

export interface Funnel {
  id: string
  name: string
  elements: FunnelElement[]
  connections: FunnelConnection[]
  updatedAt: Date
}

export interface CustomElement {
  name: string
  icon: string
  color: string
}

interface FunnelContextType {
  funnels: Funnel[]
  customElements: CustomElement[]
  addFunnel: (funnel: Funnel) => void
  updateFunnel: (id: string, updates: Partial<Funnel>) => void
  deleteFunnel: (id: string) => void
  duplicateFunnel: (id: string) => void
  getFunnel: (id: string) => Funnel | undefined
  addCustomElement: (element: CustomElement) => void
  deleteCustomElement: (name: string) => void
}

const FunnelContext = createContext<FunnelContextType | undefined>(undefined)

export function FunnelProvider({ children }: { children: ReactNode }) {
  const [funnels, setFunnels] = useState<Funnel[]>([])
  const [customElements, setCustomElements] = useState<CustomElement[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const storedFunnels = localStorage.getItem("funnels")
    const storedCustomElements = localStorage.getItem("customElements")

    if (storedFunnels) {
      const parsedFunnels = JSON.parse(storedFunnels).map((funnel: any) => ({
        ...funnel,
        updatedAt: new Date(funnel.updatedAt),
      }))
      setFunnels(parsedFunnels)
    }
    if (storedCustomElements) {
      setCustomElements(JSON.parse(storedCustomElements))
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("funnels", JSON.stringify(funnels))
    }
  }, [funnels, isLoaded])

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("customElements", JSON.stringify(customElements))
    }
  }, [customElements, isLoaded])

  const addFunnel = (funnel: Funnel) => {
    setFunnels((prev) => [...prev, funnel])
  }

  const updateFunnel = (id: string, updates: Partial<Funnel>) => {
    setFunnels((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates, updatedAt: new Date() } : f)))
  }

  const deleteFunnel = (id: string) => {
    setFunnels((prev) => prev.filter((f) => f.id !== id))
  }

  const duplicateFunnel = (id: string) => {
    const funnel = funnels.find((f) => f.id === id)
    if (funnel) {
      const newFunnel: Funnel = {
        ...funnel,
        id: Date.now().toString(),
        name: `Cópia de ${funnel.name}`,
        updatedAt: new Date(),
      }
      addFunnel(newFunnel)
    }
  }

  const getFunnel = (id: string) => {
    return funnels.find((f) => f.id === id)
  }

  const addCustomElement = (element: CustomElement) => {
    setCustomElements((prev) => [...prev, element])
  }

  const deleteCustomElement = (name: string) => {
    setCustomElements((prev) => prev.filter((el) => el.name !== name))
  }

  return (
    <FunnelContext.Provider
      value={{
        funnels,
        customElements,
        addFunnel,
        updateFunnel,
        deleteFunnel,
        duplicateFunnel,
        getFunnel,
        addCustomElement,
        deleteCustomElement,
      }}
    >
      {children}
    </FunnelContext.Provider>
  )
}

export function useFunnel() {
  const context = useContext(FunnelContext)
  if (!context) {
    throw new Error("useFunnel must be used within FunnelProvider")
  }
  return context
}
