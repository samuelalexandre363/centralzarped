"use client"

import { useEffect, useRef } from "react"

interface AnimatedNumberProps {
  value: number
  duration?: number
  format?: "number" | "currency" | "percent"
  className?: string
}

export function AnimatedNumber({ value, duration = 900, format = "number", className = "" }: AnimatedNumberProps) {
  const elementRef = useRef<HTMLSpanElement>(null)
  const previousValueRef = useRef<number>(0)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const from = previousValueRef.current
    const to = value
    const start = performance.now()

    function step(now: number) {
      const t = Math.min(1, (now - start) / duration)
      // easeInOutQuad
      const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
      const currentValue = from + (to - from) * eased

      if (element) {
        if (format === "currency") {
          element.textContent = new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }).format(Math.round(currentValue))
        } else if (format === "percent") {
          element.textContent = `${Math.round(currentValue)}%`
        } else {
          element.textContent = Math.round(currentValue).toLocaleString("pt-BR")
        }
      }

      if (t < 1) {
        requestAnimationFrame(step)
      }
    }

    requestAnimationFrame(step)
    previousValueRef.current = value
  }, [value, duration, format])

  return <span ref={elementRef} className={className} />
}
