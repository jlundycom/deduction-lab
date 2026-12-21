export function moveStep(order: string[], from: number, to: number) {
  if (from < 0 || from >= order.length || to < 0 || to >= order.length) return order
  const next = [...order]
  const [step] = next.splice(from, 1)
  next.splice(to, 0, step)
  return next
}
