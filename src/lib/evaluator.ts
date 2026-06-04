const HIGH_INTENT = ["pricing", "demo", "budget", "enterprise", "procurement", "seats"]
const LOW_INTENT = ["unsubscribe", "wrong number", "student", "expensive"]

export function computeConversionProbability(text: string | undefined): number {
  const base = 0.35
  if (!text) return base
  const lower = text.toLowerCase()
  let delta = 0
  for (const t of HIGH_INTENT) if (lower.includes(t)) delta += 0.15
  for (const t of LOW_INTENT) if (lower.includes(t)) delta -= 0.2
  const prob = Math.min(0.99, Math.max(0.01, base + delta))
  return prob
}

export function predictedLTV(baseHistoricalValue: number, text?: string) {
  const prob = computeConversionProbability(text)
  return baseHistoricalValue * prob
}
