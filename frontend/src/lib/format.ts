export function formatDuration(minutes: number | null | undefined): string | null {
  if (!minutes) return null
  if (minutes < 60) return `${minutes} Min.`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h} Std. ${m} Min.` : `${h} Std.`
}

/**
 * Skaliert eine Mengenangabe wie "200 g", "1,5 EL" oder "1/2 Bund" auf eine andere Portionenzahl.
 * Angaben ohne führende Zahl bleiben unverändert.
 */
export function scaleAmount(amount: string | null, factor: number): string | null {
  if (!amount || factor === 1) return amount
  const match = amount.match(/^\s*(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)(.*)$/)
  if (!match) return amount
  const raw = match[1].replace(/\s/g, '')
  let value: number
  if (raw.includes('/')) {
    const [a, b] = raw.split('/').map(Number)
    value = b ? a / b : NaN
  } else {
    value = Number(raw.replace(',', '.'))
  }
  if (!Number.isFinite(value)) return amount
  const scaled = value * factor
  const rounded = scaled >= 10 ? Math.round(scaled) : Math.round(scaled * 100) / 100
  return rounded.toLocaleString('de-DE') + match[2]
}
