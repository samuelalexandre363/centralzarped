interface ConnectionLineProps {
  from: { x: number; y: number }
  to: { x: number; y: number }
}

export function ConnectionLine({ from, to }: ConnectionLineProps) {
  const midY = (from.y + to.y) / 2
  const path = `M ${from.x} ${from.y} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y}`

  return <path d={path} stroke="var(--accent-100)" strokeWidth="2" fill="none" opacity="0.6" strokeLinecap="round" />
}
